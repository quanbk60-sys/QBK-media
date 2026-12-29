# Lời nguyên văn trong phiếu, tách theo câu. (mã, vai, chữ)
K=[l.split('|') for l in '''1a|KE|Lan học cấp 3.
1b|KE|Từ nhà tới trường năm cây số, phải đạp xe qua một quả đồi.
1c|KE|Trên đồi toàn mộ.
1d|KE|Chiều đó tháng mười, mưa tầm tã.
1e|KE|Ngang quả đồi đó, có một cô bé trạc tuổi Lan đứng vẫy.
2a|BE|Bạn ơi, cho mình đi nhờ với.
2b|LAN|Lên đi, ướt hết rồi kìa.
2c|KE|Cô bé nhẹ tênh.
2d|KE|Lan tưởng chưa có ai ngồi lên.
3a|LAN|Nhà bạn ở đâu?
3b|BE|Cứ đi đi. Mình chỉ.
4a|KE|Được một đoạn, xe nặng dần.
4b|KE|Lan đứng hẳn lên mà đạp, xe vẫn ì ra.
4c|KE|Lan nhìn xuống.
4d|KE|Hai bàn chân cô bé đang kéo lê dưới đường.
4e|KE|Lúc nãy, nó còn chưa chạm đất.
5a|KE|Một bàn tay vòng qua eo Lan.
5b|KE|Ngón tay dài tới đầu gối.
5c|KE|Tóc ai ướt nhẹp, quấn vào tay lái.
5d|LAN|Bạn… sao bạn dài ra vậy?
5e|BE|Mình mất ba mươi năm rồi.
5f|BE|Lúc mất, mình mới mười lăm.
5g|KE|Nó ghé sát tai Lan.
5h|BE|Mà ở dưới đó… mình vẫn lớn.
6a|KE|Lan khóc, cắm đầu đạp.
6b|BE|Hôm đó cũng mưa thế này.
6c|BE|Mình vẫy một đứa bạn cùng lớp.
6d|BE|Nó thấy mình.
6e|BE|Nó không dừng.
7a|KE|Tới cổng nhà, sau lưng Lan nhẹ bẫng.
7b|KE|Mẹ chạy ra, nhìn qua vai Lan, mặt trắng bệch.
7c|ME|Lan… con chở ai về vậy?
7d|KE|Sau lưng Lan, có tiếng cười khúc khích.
7e|BE|Hoa ơi. Cho mình đi nhờ với.'''.split('\n')]
L={a:{'who':b,'text':c} for a,b,c in K}
CUM={'ke':[a for a,b,_ in K if b in('KE','LAN')],'be':[a for a,b,_ in K if b=='BE'],'me':[a for a,b,_ in K if b=='ME']}
