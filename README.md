# G5 · Phân tích, Trực quan hóa & Mô hình hóa Dữ liệu

[![Deploy to GitHub Pages](https://github.com/nguyenvanhau896/data-analysis-and-visualization/actions/workflows/pages.yml/badge.svg)](https://github.com/nguyenvanhau896/data-analysis-and-visualization/actions/workflows/pages.yml)
[![Live Portfolio](https://img.shields.io/badge/GitHub%20Pages-Live%20Demo-2546c7?logo=githubpages&logoColor=white)](https://nguyenvanhau896.github.io/data-analysis-and-visualization/)
[![Unified Report PDF](https://img.shields.io/badge/B%C3%A1o%20c%C3%A1o%20t%E1%BB%95ng%20h%E1%BB%A3p-PDF-0f766e?logo=adobeacrobatreader&logoColor=white)](docs/G5-report.pdf)

Kho lưu trữ và trang trình bày trực tuyến (GitHub Pages) bài tập lớn học phần **Nền tảng lập trình cho phân tích và trực quan dữ liệu** — Trường Đại học Bách khoa, ĐHQG TP.HCM (Học kỳ 261, năm học 2026–2027).

- **Giảng viên hướng dẫn:** TS. Lê Thành Sách
- **Nhóm thực hiện (Nhóm G5):**
  - Nguyễn Văn Hậu — `2570750`
  - Nguyễn Minh Lộc — `2570756`
- **Trang web trực tuyến (GitHub Pages):** https://nguyenvanhau896.github.io/data-analysis-and-visualization/
- **Slide thuyết trình hoàn chỉnh (38 slides, PPTX):** [docs/G5-presentation-slides.pptx](docs/G5-presentation-slides.pptx)
- **Video thuyết trình đầy đủ (3 phần ghép chung):** https://www.youtube.com/watch?v=9lHF_-yWXqg
- **Video lẻ từng phần:**
  - Phần 1 (Tabular — UCI Coupon): https://www.youtube.com/watch?v=uQPP1CKQbT8
  - Phần 2 (Text — UIT-VSFC): https://youtu.be/00numhmWSho
  - Phần 3 (Time Series — UCI Air Quality): https://youtu.be/wJYdEF_mSes
- **Báo cáo tổng hợp đầy đủ 3 phần (PDF):** [docs/G5-report.pdf](docs/G5-report.pdf) · Nguồn LaTeX: [reports/HCMUT_Report_Template__1_/report.tex](reports/HCMUT_Report_Template__1_/report.tex)

---

## Tổng quan 3 bài thực nghiệm

| Phần | Dạng dữ liệu | Bộ dữ liệu | Mô hình được chọn (Validation) | Kết quả chính | Notebook & Trang dự án |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Phần 1** | Dữ liệu bảng (Tabular) | UCI In-Vehicle Coupon Recommendation (`12.610` mẫu sạch) | **SVM nhân RBF** | Val Macro-F1 `0,7226` · Test Acc `0,7276` · Test Macro-F1 `0,7178` | [tabular.ipynb](notebooks/tabular.ipynb) · [Video](https://www.youtube.com/watch?v=uQPP1CKQbT8) · [Trang dự án](https://nguyenvanhau896.github.io/data-analysis-and-visualization/assignments/tabular/) |
| **Phần 2** | Dữ liệu văn bản (Text) | UIT-VSFC phản hồi sinh viên tiếng Việt (`16.175` mẫu) | **TF-IDF `char_wb` (3–5) + LinearSVC cân bằng** | Val Macro-F1 `0,7669` · Test Acc `0,8812` · Test Macro-F1 `0,7504` | [text.ipynb](notebooks/text.ipynb) · [Trang dự án](https://nguyenvanhau896.github.io/data-analysis-and-visualization/assignments/text/) |
| **Phần 3** | Chuỗi thời gian (Time Series) | UCI Air Quality (`9.357` mốc giờ, `357` ngày hợp lệ) | **SARIMA (Weekly)** (`6` folds × `30` ngày) | Val MAE `26,09` · Test MAE `23,14` (95% PI: `30/30` ngày) · Ridge `17,18` µg/m³ | [optional.ipynb](notebooks/optional.ipynb) · [Video](https://youtu.be/wJYdEF_mSes) · [Trang dự án](https://nguyenvanhau896.github.io/data-analysis-and-visualization/assignments/optional/) |

---

## Cấu trúc thư mục

```text
.
├── .github/workflows/pages.yml          # Tự động kết xuất notebook & triển khai GitHub Pages
├── docs/                                # Nguồn trang web GitHub Pages
│   ├── index.html                       # Trang chủ portfolio (kèm khung xem báo cáo PDF)
│   ├── G5-report.pdf                    # Báo cáo tổng hợp đầy đủ 3 phần (bản PDF)
│   ├── assets/css/styles.css            # Giao diện hiện đại, tương thích di động
│   └── assignments/                     # Trang chi tiết + notebook HTML + PDF từng bài
│       ├── tabular/
│       ├── text/
│       └── optional/
├── notebooks/                           # 3 Jupyter notebook đã thực thi và lưu đầu ra
│   ├── tabular.ipynb
│   ├── text.ipynb
│   └── optional.ipynb
├── reports/
│   └── HCMUT_Report_Template__1_/       # Mã nguồn LaTeX chuẩn mẫu HCMUT (report.tex + graphics/)
└── scripts/
    ├── execute_notebooks.py             # Chạy lại notebook từ dòng lệnh
    └── render-notebooks.mjs             # Kết xuất .ipynb sang HTML có mục lục & phóng to đồ thị
```

---

## Tái lập thực nghiệm & Xem trang web cục bộ

### 1. Chạy lại các notebook
Mở từng tệp trong `notebooks/` bằng Jupyter hoặc Google Colab với môi trường Python đã cài đặt `pandas`, `numpy`, `matplotlib`, `scikit-learn`, `xgboost`, `statsmodels`, `jupyter_client`, `ipykernel`, `jinja2`, sau đó chạy tuần tự từ trên xuống dưới (hoặc dùng script):

```bash
python scripts/execute_notebooks.py text optional
```

> Phần 3 tự động tải tệp nén từ UCI qua HTTPS; khi chạy ngoại tuyến có thể đặt tệp nén gốc tại `.data/AirQualityUCI.zip`.

### 2. Kết xuất lại trang notebook HTML & xem trước cục bộ

```bash
node scripts/render-notebooks.mjs
python -m http.server 8000 --directory docs
```

Sau đó truy cập `http://localhost:8000` trên trình duyệt.

### 3. Triển khai GitHub Pages
Workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) tự động chạy `node scripts/render-notebooks.mjs` và triển khai thư mục `docs/` lên GitHub Pages mỗi khi có commit đẩy lên nhánh `main`. Trong phần **Settings → Pages → Build and deployment**, chọn nguồn **GitHub Actions**.
