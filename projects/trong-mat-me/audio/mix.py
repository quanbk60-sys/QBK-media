# Giọng + nhạc (+ tiếng động có cao độ nếu có fx.wav) → mix.wav chuẩn -14 LUFS
import subprocess,os,re,json
fx=os.path.exists('audio/fx.wav')
i=['-i','audio/voice.wav','-i','audio/music.wav']+(['-i','audio/fx.wav'] if fx else [])
f="[0:a]highpass=f=70,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=140:makeup=1.5,loudnorm=I=-15:TP=-2:LRA=9,aresample=48000,pan=stereo|c0=c0|c1=c0,asplit[v][k];[1:a]loudnorm=I=-21:TP=-4:LRA=12,aresample=48000[m0];[m0][k]sidechaincompress=threshold=0.03:ratio=3:attack=120:release=700[m];"
f+= "[2:a]volume=0.6[x];[v][m][x]amix=3:normalize=0[o]" if fx else "[v][m]amix=2:normalize=0[o]"
subprocess.run(['ffmpeg','-v','error','-y',*i,'-filter_complex',f,'-map','[o]','-ar','48000','-c:a','pcm_s24le','/tmp/premix.wav'],check=True)
m=json.loads(re.search(r'\{[^{}]*\}\s*$',subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/premix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr).group())
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/premix.wav','-af',f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true",'-ar','48000','audio/mix.wav'],check=True)
print(m['input_i']); print(subprocess.run(['ffmpeg','-hide_banner','-i','audio/mix.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr[-420:])
