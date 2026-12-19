# Kịch bản thuyết trình chi tiết — Phần 2 (Text), Phần 3 (Time Series) & Kết luận (Slide 16 → Slide 38)

- **Đối tượng nghe:** TS. Lê Thành Sách (Giảng viên hướng dẫn)
- **Tệp trình chiếu đi kèm:** `Báo cáo BTL Nhóm G5 — Tabular, Text và Time Series.pptx`
- **Phạm vi trình bày:** Từ **Slide 16** đến **Slide 38** (23 slide)
- **Tổng thời lượng dự kiến:** **13 – 15 phút**
  - **Phần 2 — Text Data (Slide 16 – 25):** ~6,5 phút
  - **Phần 3 — Time Series Data (Slide 26 – 34):** ~5,5 phút *(đã tinh gọn thành 1 quy trình thống nhất, cực dễ nói & dễ hiểu!)*
  - **Kết luận chung, Hạn chế, Tài liệu tham khảo & Kết thúc (Slide 35 – 38):** ~2,0 phút

> **Nguyên tắc nói với thầy:** Xưng hô lễ phép (*"Kính thưa thầy..."*, *"Thưa thầy..."*, *"Dạ thưa thầy..."*), dùng câu ngắn dễ nói, giữ nguyên thuật ngữ tiếng Anh chuyên ngành chuẩn (*data leakage, rolling-origin validation, horizon, damped trend, selection bias, sensitivity analysis, ablation study*) thay vì dịch gượng sang tiếng Việt.

---

## PHẦN 2 — DỮ LIỆU VĂN BẢN (TEXT DATA): PHÂN LOẠI CẢM XÚC TIẾNG VIỆT (Slide 16 – 25)

### Slide 16 — Mở đầu Phần 2: Dữ liệu văn bản (Text Data) *(~25 giây)*
- **Thao tác:** Dừng 2 giây sau khi chuyển từ Phần 1 sang Slide 16, nhìn về phía thầy.
- **Lời thuyết trình:**
  > "Dạ, tiếp nối Phần 1 về dữ liệu bảng, em xin phép trình bày **Phần 2 — Text Data**, với bài toán **phân loại cảm xúc phản hồi sinh viên tiếng Việt** trên bộ ngữ liệu chuẩn **UIT-VSFC** do nhóm tác giả Nguyen và cộng sự công bố tại hội nghị IEEE KSE năm 2018.
  >
  > Thưa thầy, đầu vào là các câu nhận xét thô bằng tiếng Việt về giảng dạy và học tập, có dấu thanh, từ ghép đa âm tiết, viết tắt và phủ định theo ngữ cảnh. Đầu ra là ba nhãn: *Tiêu cực (Negative)*, *Trung tính (Neutral)* và *Tích cực (Positive)*. Khó khăn lớn nhất là dữ liệu lệch lớp rất mạnh — lớp Trung tính chỉ chiếm **4,32%** — nên nhóm giữ nguyên tập chia gốc của UIT-VSFC, chọn mô hình theo **Macro-F1** trên Validation và theo dõi thêm **Neutral Recall**."

---

### Slide 17 — Kiểm tra dữ liệu và tình trạng mất cân bằng lớp (UIT-VSFC) *(~40 giây)*
- **Thao tác:** Chỉ bảng phân chia 3 tập bên trái, rồi chỉ biểu đồ cột bên phải.
- **Lời thuyết trình:**
  > "Thưa thầy, nhóm kiểm tra dữ liệu đầu vào trên cả ba tập chia sẵn của UIT-VSFC. Sau khi bỏ 1 dòng lỗi ở tập Validation, dữ liệu sạch còn **16.175 phản hồi**: **11.426** Train, **1.583** Validation và **3.166** Test; không có giá trị thiếu và không có câu gốc nào trùng giữa các tập. Trong Train có 1 câu xuất hiện 2 lần với 2 nhãn khác nhau (11.425 câu duy nhất / 11.426 mẫu), và nhóm cũng ghi nhận cần bổ sung kiểm tra trùng sau khi chuẩn hóa chữ thường.
  >
  > Nhìn biểu đồ bên phải, thầy thấy *Tích cực* chiếm **49,69%**, *Tiêu cực* **45,99%**, còn *Trung tính* chỉ có **698 mẫu (4,32%)**. Nếu dùng một **Dummy Classifier** luôn đoán Positive, Accuracy đã đạt **50,85%** nhưng Neutral Recall bằng **0%**. Vì vậy ta không thể chỉ đánh giá bằng Accuracy."

---

### Slide 18 — EDA: Tỷ lệ lớp giữa các tập và phân phối độ dài câu *(~40 giây)*
- **Thao tác:** Chỉ lần lượt biểu đồ tỷ lệ lớp bên trái và biểu đồ độ dài câu bên phải.
- **Lời thuyết trình:**
  > "Ở bước EDA, biểu đồ bên trái cho thấy tỷ lệ các lớp khá đồng đều giữa 3 tập, chỉ có Trung tính tăng nhẹ từ **4,01%** ở Train lên **5,27%** ở Test, còn Tiêu cực giảm **2,10 điểm %**.
  >
  > Biểu đồ bên phải cho thấy độ dài câu (đếm theo khoảng trắng) khác nhau rõ theo nhãn: câu *Trung tính* ngắn nhất với trung vị **8 từ** (trung bình 9,82), *Tích cực* là **10 từ**, còn *Tiêu cực* dài nhất với trung vị **13 từ** (trung bình 16,89). Do tiếng Việt có từ ghép nhiều âm tiết, đếm theo khoảng trắng là thước đo độ dài thống nhất, đồng thời gợi ý nhóm phân tích lỗi tập Test theo 3 nhóm độ dài: ngắn, vừa và dài."

---

### Slide 19 — EDA: Từ khóa đặc trưng và hiện tượng từ phủ định “không” *(~35 giây)*
- **Thao tác:** Chỉ thanh `"nhiệt tình"` và thanh `"không"` trên biểu đồ cụm từ.
- **Lời thuyết trình:**
  > "Thưa thầy, khi xem tần suất một số từ khóa đặc trưng theo lớp, nhóm thấy hai điểm trái ngược. Một là từ khen như *“nhiệt tình”* phân tách rất mạnh: xuất hiện ở **31,0%** câu Tích cực nhưng chỉ **1,7%** câu Tiêu cực.
  >
  > Hai là từ phủ định *“không”* lại xuất hiện ở **cả ba lớp**: **28,5%** ở Tiêu cực, **18,9%** ở Trung tính (*“không có góp ý”*) và **4,1%** ở Tích cực (*“không dài dòng”*, *“không cần cải thiện”*). Điều này báo trước mô hình unigram dễ hiểu nhầm câu phủ định, nên nhóm cần thử thêm **Word Bigram (1–2)** và **Character n-gram (`char_wb` 3–5)**."

---

### Slide 20 — Chuẩn hóa tiếng Việt (Unicode NFC) và Pipeline TF-IDF *(~45 giây)*
- **Thao tác:** Chỉ dòng `unicodedata.normalize('NFC', text)` và `Pipeline` bên trái, rồi tóm lược 3 ý bên phải.
- **Lời thuyết trình:**
  > "Về tiền xử lý, nhóm chuẩn hóa văn bản về **Unicode NFC** để đồng nhất bảng mã dấu tiếng Việt, chuyển chữ thường, xóa URL/email nhưng **giữ nguyên dấu thanh và dấu câu** để không làm mất nghĩa. Sau chuẩn hóa không có câu nào bị rỗng.
  >
  > Để chống **data leakage**, toàn bộ TF-IDF (`sublinear_tf=True`) được đóng gói trong `Pipeline`, chỉ học từ vựng trên Train. Nhóm so sánh hai hướng:
  > - **Word TF-IDF** (1 và 1–2, tối đa 60.000 features): gọn nhẹ, không cần bộ tách từ ngoài.
  > - **Char TF-IDF (`char_wb` 3–5, tối đa 80.000 features)** kết hợp **LinearSVC (`class_weight='balanced'`)**: xử lý tốt lỗi chính tả, viết tắt và âm tiết tiếng Việt; còn `class_weight='balanced'` tăng trọng số phạt cho lớp Trung tính ngay trong hàm mất mát mà không cần oversampling."

---

### Slide 21 — So sánh 5 cấu hình trên tập Validation *(~50 giây)*
- **Thao tác:** Chỉ dòng `Word TF-IDF (1–2) + LR (default)` rồi so với dòng đầu `Char TF-IDF (3–5) + LinearSVC (balanced)`.
- **Lời thuyết trình:**
  > "Thưa thầy, bảng kết quả trên **1.583 mẫu Validation** thể hiện rất rõ sự đánh đổi giữa Accuracy và lớp Trung tính.
  >
  > Nếu chỉ chọn theo Accuracy, **Word TF-IDF (1–2) + LR (default)** cao nhất (**90,78%**), nhưng Neutral Recall chỉ có **9,59%** — gần như bỏ sót lớp Trung tính, nên Macro-F1 chỉ đạt **0,6754**.
  >
  > Khi bật `class_weight='balanced'`, Accuracy giảm nhẹ về **88,00%**, nhưng Neutral Recall tăng vọt từ **9,59% lên 58,90%** và Macro-F1 tăng **+7,55 điểm %** lên **0,7509**. Thêm **Bigram** tiếp tục nâng Neutral Precision từ **0,2427 lên 0,3440**, đẩy Macro-F1 tăng thêm **3,73 điểm %**.
  >
  > Cuối cùng, **Char TF-IDF (3–5) + LinearSVC (balanced)** dẫn đầu cả **Macro-F1 (0,7669)** lẫn **Weighted-F1 (0,9029)** nên được chọn cho bước Test."

---

### Slide 22 — Đánh giá độc lập trên tập Test UIT-VSFC *(~45 giây)*
- **Thao tác:** Chỉ 3 thẻ KPI ở góc phải trên, hàng *Trung tính* trong bảng và ô *(Tích cực → Tiêu cực = 118)* trên Confusion Matrix.
- **Lời thuyết trình:**
  > "Sau khi chốt cấu hình, nhóm huấn luyện lại pipeline trên **13.009 mẫu Train + Validation** rồi đánh giá 1 lần trên **3.166 mẫu Test**.
  >
  > Mô hình đoán đúng **2.790 / 3.166 mẫu**, đạt **Accuracy 88,12%**, **Weighted-F1 88,23%** và **Macro-F1 75,04%**. Hai lớp lớn đạt F1 rất cao (**0,90** Tiêu cực, **0,91** Tích cực).
  >
  > Điểm yếu nằm ở lớp *Trung tính*: trong **167 mẫu**, mô hình chỉ đoán đúng **76 mẫu (Recall 45,51%)**, nhầm 50 sang Tiêu cực và 41 sang Tích cực; đồng thời có 104 ca **False Positive** trong 180 ca đoán Trung tính. F1 Trung tính thấp (**0,4380**) làm Macro-F1 thấp hơn Weighted-F1 **13,19 điểm %**. Lỗi nhiều nhất toàn ma trận là **Tích cực → Tiêu cực** với **118 / 376 lỗi (31,4%)**."

---

### Slide 23 — Phân tích lỗi theo độ dài phản hồi trên tập Test *(~35 giây)*
- **Thao tác:** Chỉ đường đỏ (Neutral Recall) đi xuống mạnh trên biểu đồ bên trái và cột *Neutral R* bên phải.
- **Lời thuyết trình:**
  > "Thưa thầy, khi tách tập Test theo 3 nhóm độ dài, nhóm thấy rõ trong khi Accuracy giữ ổn định **87 – 89%**, thì **Neutral Recall giảm rất mạnh theo độ dài**:
  > - Câu ngắn 0–5 từ: đúng **42/56 mẫu (75,0%)**.
  > - Câu vừa 6–15 từ: còn **32/86 mẫu (37,2%)**.
  > - Câu dài 16+ từ: chỉ còn **2/25 mẫu (8,0%)** — cộng lại đúng bằng 76/167 trên Confusion Matrix.
  > Dù nhóm câu dài chỉ có 25 mẫu Trung tính, xu hướng này cho thấy câu càng dài càng nhiều vế câu pha trộn khiến mô hình tuyến tính dễ đẩy sang hai lớp lớn."

---

### Slide 24 — Phân tích ví dụ lỗi và diễn giải trọng số từ vựng *(~40 giây)*
- **Thao tác:** Chỉ biểu đồ từ khóa phía trên rồi chỉ 3 khung ví dụ bên dưới.
- **Lời thuyết trình:**
  > "Đọc trực tiếp nhóm lỗi lớn nhất (118 câu Tích cực bị đoán thành Tiêu cực), nhóm thấy 2 dạng lỗi điển hình:
  > - **Phủ định kép / phủ định điểm xấu:** như *“rất thực tế không dài dòng .”* hay *“thầy dạy rất nhiệt tình ... không cần cải thiện gì cả .”* — nghĩa khen nhưng bị cộng dồn trọng số âm của *“không”*, *“dài dòng”*, *“cần cải thiện”*.
  > - **Khen gián tiếp:** như *“bắt đầu buổi học đúng giờ .”*, thiếu tính từ khen trực tiếp.
  >
  > Biểu đồ phía trên lấy từ mô hình phụ **Word LR (1–2)** để tham khảo các từ khóa nổi bật (*“nên”*, *“cần”* ở Tiêu cực; *“tốt”*, *“dễ hiểu”*, *“nhiệt tình”* ở Tích cực) — nhóm lưu ý không suy thẳng hệ số này cho Char LinearSVC."

---

### Slide 25 — Tổng kết, hạn chế và hướng phát triển (Phần 2) *(~35 giây)*
- **Thao tác:** Chỉ khung kết luận trên và 3 cột hướng mở rộng dưới.
- **Lời thuyết trình:**
  > "Tóm lại Phần 2, **Char TF-IDF (3–5) + LinearSVC (balanced)** nhanh, gọn và đạt **88,12% Accuracy**, **75,04% Macro-F1** mà không cần bộ tách từ ngoài. Về quy trình, bước huấn luyện và chọn mô hình hoàn toàn không bị data leakage, nhưng nhóm ghi nhận bước EDA ban đầu có xem phân bố nhãn Test nên cần giới hạn toàn bộ EDA trong Train.
  >
  > Ba hướng mở rộng tiếp theo là: kiểm tra trùng sau chuẩn hóa chữ thường, chạy **Ablation Study**, và đối chiếu với **PhoBERT** (Nguyen & Nguyen, EMNLP 2020) để hiểu tốt hơn câu phủ định và câu nhiều vế."

---

## PHẦN 3 — CHUỖI THỜI GIAN (TIME SERIES DATA): DỰ BÁO NO₂ TRONG 30 NGÀY TỚI (Slide 26 – 34)

### Slide 26 — Mở đầu Phần 3: Chuỗi thời gian (Time Series Data) *(~25 giây)*
- **Thao tác:** Chuyển giọng rõ ràng sang Phần 3.
- **Lời thuyết trình:**
  > "Dạ, tiếp theo em xin trình bày **Phần 3 — Time Series Data**, với bài toán **dự báo nồng độ khí $\mathrm{NO}_2$ trung bình ngày trong 30 ngày tới** trên bộ dữ liệu thực tế **UCI Air Quality** (De Vito và cộng sự, 2008).
  >
  > Thưa thầy, dữ liệu được đo theo giờ suốt **13 tháng** tại một trạm giao thông đô thị ở Ý. Biến mục tiêu là nồng độ $\mathrm{NO}_2$ tham chiếu (`NO2(GT)`, đơn vị $\mu\mathrm{g}/\mathrm{m}^3$). Để phần đánh giá thật rõ ràng và công bằng, nhóm giữ **30 ngày cuối** làm tập Test độc lập, và dùng **1 quy trình Rolling-Origin Validation thống nhất** (6 cửa sổ trượt × 30 ngày không chồng lấn) để so sánh **7 mô hình kinh điển** từ đơn giản đến nâng cao."

---

### Slide 27 — Làm sạch trục thời gian và phát hiện các đợt thiếu NO₂ *(~40 giây)*
- **Thao tác:** Chỉ 2 tầng biểu đồ bên trái: đường xanh đậm (Rolling Mean 24h) ở trên và các đỉnh đỏ (ngày thiếu 100%) ở dưới.
- **Lời thuyết trình:**
  > "Thưa thầy, bước làm sạch dữ liệu cảm biến gồm 3 việc chính:
  > 1. Đọc tệp CSV định dạng châu Âu (phân cách `;`, thập phân `,`), bỏ các dòng trống cuối tệp còn **9.357 mốc giờ** × **15 cột**, rồi ép về trục giờ liên tục `asfreq('h')`.
  > 2. Theo quy ước UCI, mã **`-200`** nghĩa là cảm biến bị lỗi/thiếu dữ liệu — nhóm đổi toàn bộ `-200` sang `NaN` để số âm giả không kéo tụt trung bình. Sau khi đổi, `NO2(GT)` thiếu **17,55%** (1.642 giờ), còn `NMHC(GT)` thiếu tới 90,23%.
  > 3. Như hình dưới màu đỏ cho thấy, dữ liệu thiếu **tập trung theo từng đợt** (có những ngày mất 100%). Nhóm **giữ nguyên `NaN`**, không tự ý điền số giả khi EDA và đánh giá; còn đường **Rolling Mean 24 giờ** ở hình trên giúp thấy rất rõ nồng độ $\mathrm{NO}_2$ tăng dần vào mùa đông."

---

### Slide 28 — EDA: Ba chu kỳ nổi bật của NO₂ (Giờ – Thứ – Tháng) *(~40 giây)*
- **Thao tác:** Chỉ lần lượt 3 hình từ trái sang phải: đỉnh 19h → cột đỏ Thứ 6 → đỉnh mùa đông T02/05.
- **Lời thuyết trình:**
  > "Ba biểu đồ EDA cho thấy rất rõ các quy luật thực tế của $\mathrm{NO}_2$, thưa thầy:
  > - **Hình trái (theo giờ):** Đạt đỉnh giờ tan tầm **19:00 (150,1 $\mu\mathrm{g}/\mathrm{m}^3$)** và thấp nhất lúc **04:00 sáng (58,6)** — riêng khung 3 giờ sáng chỉ có 26 mẫu đo nên ta không so sánh ngang bằng.
  > - **Hình giữa (theo thứ):** Cao nhất vào **Thứ Sáu (123,5)** và giảm sâu vào **Chủ nhật (91,7)**. Đây là bằng chứng trực tiếp cho **chu kỳ tuần 7 ngày (Weekly Seasonality)**.
  > - **Hình phải (theo tháng):** Thấp nhất mùa hè **T08/2004 (70,1)** và cao nhất mùa đông **T02/2005 (160,7)**.
  >
  > Nói ngắn gọn, từ EDA ta rút ra **2 tín hiệu lớn nhất** để đưa vào mô hình dự báo theo ngày: **xu hướng tăng về mùa đông** và **chu kỳ lặp lại 7 ngày trong tuần**."

---

### Slide 29 — EDA: Tương quan với các biến khác & Nguyên tắc chống Data Leakage *(~35 giây)*
- **Thao tác:** Chỉ top 3 hàng tô đậm (`NOx`, `CO`, `C6H6`) trong bảng, rồi nhấn mạnh mục thứ 3 bên phải.
- **Lời thuyết trình:**
  > "Thưa thầy, bảng tương quan Pearson cho thấy $\mathrm{NO}_2$ đi cùng rất chặt với các khí thải giao thông khác như **$\mathrm{NO}_x$ (+0,76)**, **CO (+0,68)** và **Benzen (+0,61)**, và tương quan âm nhẹ với **độ ẩm tuyệt đối (−0,34)** và **nhiệt độ (−0,19)**.
  >
  > Tuy tương quan cao như vậy, nhóm **không đưa các biến này vào mô hình dự báo** vì lý do rất đơn giản: tại thời điểm ta cần dự báo $\mathrm{NO}_2$ cho **30 ngày sắp tới**, ta **không có số đo thực của $\mathrm{NO}_x$ hay thời tiết trong 30 ngày đó**. Nếu lấy số đo tương lai đưa vào sẽ bị **data leakage**; chỉ nên dùng biến thời tiết khi có nguồn dự báo khí tượng phát hành đúng tại mốc dự báo."

---

### Slide 30 — Tổng hợp theo ngày & Cách chia tập Rolling-Origin (Expanding Window) *(~45 giây)*
- **Thao tác:** Chỉ phần trên (mốc cắt đỏ `06/03/2005`) rồi chỉ phần dưới (các thanh Fold 1 → Fold 6 mở rộng dần + thanh Test màu đỏ).
- **Lời thuyết trình:**
  > "Thưa thầy, từ chuỗi giờ nhóm tổng hợp về trung bình ngày, thu được **357 ngày có dữ liệu** và giữ nguyên **34 ngày trống** (trung bình **111,91 ± 32,46 $\mu\mathrm{g}/\mathrm{m}^3$**).
  >
  > Với chuỗi thời gian, ta tuyệt đối không chia ngẫu nhiên mà phải chia đúng thứ tự thời gian như sơ đồ rất trực quan ở hình dưới:
  > - **30 ngày cuối (`06/03 – 04/04/2005`, thanh màu đỏ):** tách riêng làm **tập Test độc lập**.
  > - **327 ngày trước đó:** dùng **Rolling-Origin Validation (Expanding Window)** qua **6 cửa sổ trượt không chồng lấn** (Fold 1 đến Fold 6, tổng **164 ngày đánh giá**). Ở mỗi fold, mô hình chỉ học lịch sử màu xanh dương phía trước rồi dự báo đúng **30 ngày màu xanh ngọc tiếp theo** — khớp 100% độ dài 30 ngày của tập Test và không bao giờ nhìn vào tương lai."

---

### Slide 31 — 7 mô hình so sánh: Từ Baseline cơ bản đến Thống kê & Học máy *(~40 giây)*
- **Thao tác:** Chỉ cột trái (3 Baseline) rồi sang cột phải (4 mô hình nâng cao).
- **Lời thuyết trình:**
  > "Trước khi xem điểm số, em xin tóm tắt nhanh **7 mô hình kinh điển** nhóm so sánh trên cùng 6 cửa sổ trượt, tăng dần từ đơn giản đến phức tạp:
  > - **Bên trái là 3 Baseline cơ bản:** *Naive* (lấy giá trị ngày cuối cùng), *Weekday Average* (lấy trung bình theo từng thứ T2–CN) và *Linear Trend* (vẽ đường thẳng xu hướng theo ngày).
  > - **Bên phải là 4 mô hình nâng cao** tận dụng đúng 2 phát hiện từ EDA (xu hướng + chu kỳ 7 ngày):
  >   - **Trend + Weekday Ridge:** hồi quy Ridge ghép xu hướng theo ngày + One-Hot thứ trong tuần — chỉ 8 tham số, cực gọn nhẹ.
  >   - **Holt-Winters (ETS):** làm mượt mũ kinh điển có xu hướng tắt dần (*damped trend*) và mùa vụ 7 ngày.
  >   - **SARIMA (Weekly):** `SARIMA(1,1,1)(0,0,1)[7]` học biến động gần đây kết hợp chu kỳ 7 ngày, xử lý tự nhiên các ngày `NaN` và sinh được khoảng dự báo 95%.
  >   - **XGBoost (Lag Features):** mô hình cây học máy dùng giá trị trễ 1, 2, 3, 7, 14 ngày + thứ trong tuần, dự báo lặp từng ngày."

---

### Slide 32 — Kết quả Rolling-Origin Validation (6 mốc × 30 ngày) *(~40 giây)*
- **Thao tác:** Chỉ thanh màu xanh đậm trên cùng (`SARIMA (Weekly)`) và bảng số liệu bên phải.
- **Lời thuyết trình:**
  > "Thưa thầy, đây là kết quả trên **6 cửa sổ trượt Validation (tổng 164 ngày đánh giá)**, xếp hạng theo **Mean MAE**.
  >
  > Mô hình dẫn đầu rõ ràng là **SARIMA (Weekly)** với **Mean MAE 26,09 ± 8,37 $\mu\mathrm{g}/\mathrm{m}^3$**, RMSE **32,05** và sMAPE **22,3%** — giảm tới **24,4% sai số** so với Naive (**34,53**) và **20,5%** so với Weekday Average (**32,80**).
  >
  > Tiếp theo sát nút là hai mô hình cũng kết hợp xu hướng và chu kỳ 7 ngày: **Holt-Winters (27,92)** và **Trend + Weekday Ridge (28,15)**, cả ba đều vượt Linear Trend (**28,67**) và **XGBoost (31,76)**. Theo đúng nguyên tắc, nhóm chốt **SARIMA (Weekly)** làm mô hình được chọn để đánh giá trên tập Test."

---

### Slide 33 — Đánh giá trên tập Test (30 ngày cuối) *(~45 giây)*
- **Thao tác:** Chỉ dải màu xanh nhạt (95% PI), đường xanh đậm (SARIMA), đường nét đứt xanh ngọc (Trend + Weekday Ridge) và đường đỏ (XGBoost).
- **Lời thuyết trình:**
  > "Huấn luyện lại trên toàn bộ 327 ngày trước mốc cắt rồi dự báo **30 ngày Test cuối (`06/03 – 04/04/2005`)**, nhóm rút ra ba điểm rất rõ ràng, thưa thầy:
  > - **Thứ nhất, mô hình được chọn từ Validation — SARIMA (Weekly):** đạt **MAE 23,14 $\mu\mathrm{g}/\mathrm{m}^3$** (sMAPE **17,31%**), còn tốt hơn mức Validation (26,09), vượt Naive, Weekday Average, Holt-Winters và XGBoost; đặc biệt **khoảng dự báo 95% màu xanh nhạt phủ trọn vẹn 30/30 ngày thực tế**.
  > - **Thứ hai, điểm sáng Trend + Weekday Ridge:** đạt MAE thấp nhất trên Test (**17,18 $\mu\mathrm{g}/\mathrm{m}^3$**, sMAPE **13,04%**) nhờ bám rất sát nhịp tuần với độ phức tạp tối thiểu. Tuy nhiên, để tránh **Selection Bias**, nhóm vẫn giữ đúng kết luận chọn SARIMA theo Validation chứ không quay lại đổi sau khi đã xem tập Test.
  > - **Thứ ba, vì sao XGBoost (Lag Features) có sai số cao nhất (28,54)?** Nhìn đường chấm gạch đỏ thầy có thể thấy: khi phải dự báo lặp 30 bước (lấy dự báo hôm trước làm đầu vào cho hôm sau), sai số bị cộng dồn dần lên cao, và mô hình cây khó ngoại suy xu hướng giảm cuối tháng 3 trên chuỗi ngắn 13 tháng."

---

### Slide 34 — Sensitivity Analysis (≥18 giờ đo/ngày) & Tổng kết Phần 3 *(~35 giây)*
- **Thao tác:** Chỉ 2 cột `MAE 30 ngày` và `MAE 29 ngày (≥18h)` bên trái, rồi lướt nhanh 4 ý tổng kết bên phải.
- **Lời thuyết trình:**
  > "Cuối cùng ở Phần 3, vì mỗi ngày có thể bị thiếu một vài giờ đo, nhóm làm **Sensitivity Analysis** bằng cách lọc chỉ giữ các ngày có **tối thiểu 18 giờ đo hợp lệ**. Trong 30 ngày Test có **29/30 ngày** đạt ngưỡng này.
  >
  > Bảng bên trái cho thấy khi bỏ 1 ngày thiếu nhiều giờ, **thứ hạng nhóm đầu hoàn toàn giữ nguyên** và MAE của SARIMA (**23,14 → 23,02**) hay Trend + Weekday Ridge (**17,18 → 17,10**) chỉ lệch chưa tới **0,2 $\mu\mathrm{g}/\mathrm{m}^3$** — chứng minh kết quả đánh giá ổn định, không bị méo bởi ngày thiếu giờ.
  >
  > Tổng kết Phần 3: trên chuỗi ngắn 13 tháng, các mô hình thống kê gọn nhẹ kết hợp xu hướng và chu kỳ 7 ngày (SARIMA, Trend + Weekday Ridge) tỏ ra hiệu quả hơn hẳn XGBoost dự báo lặp. Hướng phát triển tới là lọc ngưỡng ≥18 giờ ngay lúc huấn luyện, mở rộng nhiều năm – nhiều trạm đo, và tích hợp dự báo thời tiết phát hành đúng tại mốc cắt."

---

## KẾT LUẬN TỔNG HỢP 3 CHỦ ĐỀ, HẠN CHẾ, TÀI LIỆU THAM KHẢO & KẾT THÚC (Slide 35 – 38)

### Slide 35 — Kết luận tổng hợp cho cả 3 chủ đề *(~55 giây)*
- **Thao tác:** Chỉ lần lượt 3 cột Chủ đề 1 (Tabular), Chủ đề 2 (Text), Chủ đề 3 (Time Series), rồi chốt thanh điểm chung bên dưới.
- **Lời thuyết trình:**
  > "Kính thưa thầy, Slide này tổng kết kết quả chính cho **cả ba chủ đề** trong bài tập lớn của Nhóm G5:
  > - **Chủ đề 1 — Tabular Data (UCI In-Vehicle Coupon, 12.610 mẫu):** Với cách chia Stratified 60/20/20, mã hóa One-Hot 108 cột và StandardScaler, mô hình **SVM (RBF kernel)** đạt Test **Accuracy 72,76%** và **Macro-F1 71,78%**, rất ổn định so với Validation (72,26%). Điểm cần cải thiện là Recall lớp Từ chối (62,60%).
  > - **Chủ đề 2 — Text Data (UIT-VSFC tiếng Việt, 16.175 phản hồi):** Chuẩn hóa Unicode NFC giữ dấu thanh kết hợp **Char TF-IDF (3–5) + LinearSVC (balanced)** đạt Test **Accuracy 88,12%**, **Weighted-F1 88,23%** và **Macro-F1 75,04%**. Hai lớp lớn đạt F1 ~0,90–0,91, còn lớp Trung tính hiếm (4,32%) gặp khó ở câu dài và câu phủ định kép.
  > - **Chủ đề 3 — Time Series Data (UCI Air Quality, 9.357 giờ / 357 ngày):** Làm sạch mã lỗi `-200 → NaN` và đánh giá thống nhất bằng **Rolling-Origin Validation (6 mốc × 30 ngày)**, mô hình chọn **SARIMA (Weekly)** đạt Test **MAE 23,14 µg/m³** với khoảng dự báo 95% phủ trọn **30/30 ngày**; đồng thời **Trend + Weekday Ridge** gọn nhẹ đạt **17,18 µg/m³** trên Test, vượt xa XGBoost dự báo lặp (28,54).
  >
  > Xuyên suốt cả ba chủ đề là **4 nguyên tắc phương pháp thống nhất**: chống Data Leakage triệt để, chọn Metric đúng bản chất dữ liệu, luôn đối chiếu với Baseline gọn nhẹ, và dùng Error Analysis cùng Sensitivity Analysis để định hướng nâng cấp."

---

### Slide 36 — Tổng hợp hạn chế hiện tại và hướng phát triển ưu tiên *(~35 giây)*
- **Thao tác:** Chỉ lướt 3 hàng Tabular / Text / Time Series.
- **Lời thuyết trình:**
  > "Slide này tổng hợp gọn hạn chế hiện tại và hướng phát triển ưu tiên cho cả 3 phần:
  > - **Tabular:** chạy Cross-Validation nhiều fold trong `Pipeline`, dùng `GroupKFold` nếu có mã người dùng và chỉnh decision threshold cho lớp Từ chối.
  > - **Text:** kiểm tra trùng sau chuẩn hóa, chỉ làm EDA trên Train, chạy Ablation Study và thử **PhoBERT** trên blind test.
  > - **Time Series:** lọc ngưỡng ≥18 giờ/ngày ngay lúc huấn luyện, mở rộng chuỗi nhiều năm – nhiều trạm đo, thử dự báo trực tiếp (Direct Multi-step) và bổ sung dự báo thời tiết tại mốc cắt."

---

### Slide 37 — Tài liệu tham khảo học thuật *(~20 giây)*
- **Thao tác:** Dừng ngắn trên slide để thầy quan sát danh mục 12 tài liệu.
- **Lời thuyết trình:**
  > "Thưa thầy, đây là **12 nguồn tài liệu tham khảo học thuật** nhóm sử dụng xuyên suốt bài làm, gồm các bài báo và bộ dữ liệu chuẩn của Wang et al. (2017), Nguyen et al. (2018), De Vito et al. (2008), PhoBERT (2020), giáo trình dự báo của Hyndman & Athanasopoulos (2021), Box et al. (2015), Hyndman et al. (2008) và các thư viện Python chuẩn."

---

### Slide 38 — Cảm ơn *(~10 giây)*
- **Thao tác:** Đứng thẳng, nhìn thầy và cúi chào lịch sự.
- **Lời thuyết trình:**
  > "Dạ, phần trình bày về dữ liệu, phương pháp và kết quả của Nhóm G5 xin kết thúc tại đây. Em xin chân thành cảm ơn thầy đã dành thời gian lắng nghe ạ!"
