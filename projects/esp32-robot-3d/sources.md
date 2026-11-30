# Nguồn kiểm chứng

| Khẳng định trong lời đọc | Nguồn |
|---|---|
| ESP32-S3: 2 nhân Xtensa LX7, tới 240 MHz; WiFi 2,4 GHz 802.11 b/g/n; Bluetooth 5 (LE); 45 GPIO lập trình được | Espressif, trang ESP32-S3: https://www.espressif.com/en/products/socs/esp32-s3 ; datasheet: https://documentation.espressif.com/esp32-s3_datasheet_en.html |
| Bản N16R8: 16 MB flash (Quad SPI), 8 MB PSRAM (Octal SPI) | Datasheet ESP32-S3-WROOM-1/1U: https://www.espressif.com/sites/default/files/documentation/esp32-s3-wroom-1_wroom-1u_datasheet_en.pdf |
| Robot QBK: 2 motor qua mạch cầu H MX1508, màn TFT 1,8" (SPI), cảm biến khoảng cách TOF050C và nhiệt ẩm SHT31 (I2C), mic + ampli (I2S), 2 pin 18650 | Thiết kế của người dùng, repo QBK-Robo: `design/mach-noi-3d.html`, ảnh `design/anh/mach-that-*.png`, ghi chú chân trong firmware |
| ESP32 tự chạy trang web (HTTP server) | ESP-IDF HTTP Server: https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/api-reference/protocols/esp_http_server.html |
| ESP-Drone: mã nguồn mở của Espressif, chạy trên ESP32/ESP32-S2/ESP32-S3, điều khiển bằng app điện thoại qua WiFi; mã chính chuyển từ Crazyflie (GPL3) | https://docs.espressif.com/projects/espressif-esp-drone/en/latest/index.html ; https://github.com/espressif/esp-drone |
| ESPHome cấu hình ESP32 bằng YAML, kết nối Home Assistant qua API riêng; điều khiển rơ-le qua GPIO | https://esphome.io ; https://www.home-assistant.io/integrations/esphome/ |
| ESP32-S3 có giao diện camera DVP 8–16 bit và lệnh vector (SIMD 128 bit) cho AI; nhận diện khuôn mặt bằng ESP-WHO | Datasheet ESP32-S3 (mục giao diện ngoại vi); https://developer.espressif.com/workshops/edge-ai-with-esp32-s3/introduction/ ; https://github.com/espressif/esp-who |
| ESP-NOW: giao thức WiFi không cần kết nối/router, gói v1.0 tối đa 250 byte | https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/network/esp_now.html |

Ghi chú: ESP-Drone hiện được Espressif hỗ trợ hạn chế (từ 12/2022), lời đọc không nói "chính thức hỗ trợ đầy đủ".
