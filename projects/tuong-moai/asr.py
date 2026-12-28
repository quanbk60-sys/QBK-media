"""Nghe lại bằng máy (sherpa-onnx zipformer tiếng Việt, chạy tại chỗ): asr.py MODEL_DIR wav out.json -> từng từ kèm giờ bắt đầu.
Mô hình: github.com/k2-fsa/sherpa-onnx, asr-models/sherpa-onnx-zipformer-vi-int8-2025-04-20.tar.bz2"""
import sys,json,subprocess,numpy as np,sherpa_onnx as so
D,wav,out=sys.argv[1:4]
r=so.OfflineRecognizer.from_transducer(encoder=D+'/encoder-epoch-12-avg-8.int8.onnx',decoder=D+'/decoder-epoch-12-avg-8.onnx',joiner=D+'/joiner-epoch-12-avg-8.int8.onnx',tokens=D+'/tokens.txt',num_threads=4,decoding_method='modified_beam_search')
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',wav,'-f','f32le','-ar','16000','-ac','1','-'],capture_output=True).stdout,np.float32)
sil=subprocess.run(['ffmpeg','-i',wav,'-af','silencedetect=noise=-38dB:d=0.25','-f','null','-'],capture_output=True,text=True).stderr
import re
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',sil)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',sil)]
cut=[0]+[(x+y)/2 for x,y in zip(st,en)]+[len(a)/16000]; W=[]
for x,y in zip(cut,cut[1:]):
    s=r.create_stream(); s.accept_waveform(16000,np.concatenate([np.zeros(4800,np.float32),a[int(x*16000):int(y*16000)],np.zeros(8000,np.float32)])); r.decode_stream(s); R=s.result
    print(f'{x:.2f}-{y:.2f}',R.text)
    for t,ts in zip(R.tokens,R.timestamps):
        if t[0] in ' ▁' or not W: W.append([round(x+ts-0.3,2),t.strip(' ▁')])
        else: W[-1][1]+=t
json.dump(W,open(out,'w'),ensure_ascii=False)
