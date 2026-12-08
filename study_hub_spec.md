# Tài liệu Đặc tả Web Học Tập: Chess & Data Engineering Hub

> **Mục tiêu:** Xây dựng một nền tảng học tập cá nhân (Personal Learning Hub) chạy thuần phía Client (Frontend-first, tối giản Backend/Database) tập trung vào 2 lĩnh vực cốt lõi: **Cờ vua (Chess)** và **Thực tập Data Engineering tại Việt Nam (DE & LeetCode)**, tích hợp trợ lý AI sử dụng Gemini API Key cá nhân.

---

## 1. Triết lý Thiết kế & Giao diện (Anti-AI Slop UI/UX)

Để tránh cảm giác "AI slop" (lạm dụng gradient tím xanh, hiệu ứng phát sáng neon, đổ bóng quá đà, icon emoji tràn lan và bố cục rập khuôn), giao diện cần tuân thủ phong cách **Swiss Utility / Modern Workspace** (lấy cảm hứng từ Chess.com, Linear và Notion):

* **Bảng màu (Color Palette):**
  * **Nền chính (Dark Mode mặc định):** Slate/Charcoal trầm (`#161512` hoặc `#18181B`), bề mặt thẻ (`#262421` hoặc `#222226`) tạo sự tập trung cao độ, giống môi trường thi đấu cờ và IDE lập trình.
  * **Màu nhấn (Accent):** Xanh lá bảng cờ (`#81B64C`) cho phân hệ Cờ vua; Xanh dương kỹ thuật (`#3B82F6`) hoặc Cam hổ phách (`#F59E0B`) cho phân hệ Data Engineering.
  * **Đường viền:** Dùng viền mảnh `1px solid` độ tương phản thấp (`rgba(255,255,255,0.08)`) thay vì đổ bóng lớn.
* **Typography:**
  * Tiêu đề & UI: `Inter` hoặc `Plus Jakarta Sans` (hỗ trợ tiếng Việt sắc nét).
  * Nước đi cờ (PGN/FEN), Code, SQL, Đồng hồ: `JetBrains Mono` (dùng `tabular-nums` để đồng hồ đếm ngược không bị nhảy khung).
* **Bố cục (Layout):**
  * **Sidebar thu gọn (Collapsible Rail)** bên trái để chuyển nhanh giữa: `Dashboard`, `Cờ vua (Play & Study)`, `Data Engineering`, `LeetCode & SQL`, và nút mở `Gemini AI Tutor`.
  * Không gian làm việc chiếm tối đa diện tích màn hình (Zero clutter), ưu tiên bàn cờ và trình soạn thảo/đọc tài liệu.

---

## 2. Phân hệ 1: Cờ vua (Chess Arena & Academy)

### 2.1. Bàn cờ & Chế độ chơi (Giao diện chuẩn Chess.com)
* **Bố cục 3 cột kinh điển:**
  * **Trái:** Thanh đánh giá lợi thế (**Evaluation Bar**) dọc theo chiều cao bàn cờ, tự động cập nhật mượt mà theo điểm Centipawn hoặc nước chiếu hết (`+1.5`, `-0.8`, `M3`).
  * **Giữa:** Bàn cờ tương tác (hỗ trợ kéo-thả & click-to-move, highlight nước đi gần nhất, hiển thị nước đi hợp lệ, vẽ mũi tên chuột phải để tính toán biến, âm thanh đi quân/ăn quân/chiếu).
  * **Phải:** Bảng điều khiển gồm: Đồng hồ 2 bên, Danh sách nước đi (PGN có thể click để xem lại từng nước), Nút xin hòa/đầu hàng/đi lại (Takeback), và khung phân tích nhanh.
* **Chế độ chơi:**
  * **1 vs 1 (Pass & Play / Local):** Chơi 2 người trên cùng máy (có tùy chọn tự động xoay bàn cờ sau mỗi nước).
  * **1 vs Máy (Stockfish Engine):**
    * Cho phép dán **URL của Stockfish WASM / JS Worker** (hoặc chọn file local) trong phần Cài đặt để chạy trực tiếp trên trình duyệt thông qua Web Worker (không giật lag UI).
    * **Tùy chỉnh Elo máy:** Thanh trượt từ `400` đến `3000+` (cấu hình qua UCI options: `UCI_LimitStrength`, `UCI_Elo`, `Skill Level` và giới hạn độ sâu `depth`).
* **Kiểm soát thời gian (Time Controls):**
  * Bullet: `1+0`, `2+1`
  * Blitz: `3+0`, `3+2`, `5+0`
  * Rapid: `10+0`, `15+10`
  * Classical: `30+0`, `60+0` và chế độ không giới hạn (Unlimited).

### 2.2. Phân tích ván cờ (Game Analysis & Review)
* **Phân tích theo thời gian thực hoặc sau ván đấu (Post-game Review):**
  * Chạy Stockfish duyệt qua toàn bộ PGN để tính toán độ chính xác (Accuracy %) của Trắng và Đen.
  * **Biểu đồ lợi thế (Advantage Graph):** Biểu đồ đường thể hiện diễn biến ưu thế xuyên suốt ván đấu, click vào điểm bất kỳ trên biểu đồ để nhảy tới nước đi đó.
  * **Phân loại nước đi:** Gắn nhãn nước đi dựa trên độ sụt giảm điểm đánh giá (Centipawn Loss):
    * `Best` (Tốt nhất), `Excellent`, `Good`, `Inaccuracy` (Không chính xác), `Mistake` (Sai lầm), `Blunder` (Sai lầm nghiêm trọng).
  * **Mũi tên gợi ý (Best Move Arrow):** Vẽ mũi tên trên bàn cờ chỉ ra nước đi tối ưu nhất của Engine và chuỗi biến chính (Principal Variation - PV).

### 2.3. Học viện Cờ vua (Chess Academy)
* **Kho Khai cuộc (Openings Explorer):**
  * Tổng hợp các hệ thống khai cuộc phổ biến theo mã ECO (ví dụ: *Sicilian Defense, Ruy Lopez, Italian Game, French Defense, Caro-Kann, Queen's Gambit, London System, King's Indian Defense*).
  * Cho phép đi thử trực tiếp trên bàn cờ tương tác, xem ý tưởng chính (Main Ideas), các bẫy khai cuộc thường gặp và cấu trúc tốt đặc trưng.
* **Trung cuộc & Kiểm soát bàn cờ (Middlegame Strategy):**
  * Hệ thống bài học trực quan (kèm thế cờ FEN minh họa) về: Kiểm soát trung tâm, Cột mở (Open files), Ô yếu (Outposts), Cặp tượng (Bishop pair), Phối hợp quân và Các đòn chiến thuật cơ bản (Pin, Fork, Skewer, Discovered Attack).
* **Tàn cuộc (Endgame Essentials):**
  * Các thế tàn cuộc bắt buộc phải biết: Chiếu hết cơ bản (Hậu, Xe, 2 Tượng), Luật hình vuông (Rule of the Square), Đối vua (Opposition), Tàn cuộc Xe (Thế Lucena, Thế Philidor).

---

## 3. Phân hệ 2: Data Engineering Intern (Thị trường Việt Nam) & LeetCode

### 3.1. Lộ trình Data Engineer Intern (Cập nhật 2026 theo Job Demand Việt Nam)
Nội dung được tổng hợp sát với JD thực tế từ các nền tảng tuyển dụng tại Việt Nam (ITviec, TopDev, LinkedIn Vietnam, các cộng đồng Data Engineer trên Facebook như *Data Engineer Vietnam*, *Cộng đồng Data Science & AI*):

* **Module 1: SQL Nâng cao (Kỹ năng bắt buộc số 1 khi phỏng vấn Intern tại VN)**
  * Window Functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LEAD`, `LAG`), CTEs & Recursive CTEs.
  * Tối ưu hóa truy vấn (Query Optimization): Execution Plan, Indexing, Partitioning, Clustering.
  * Thực hành trên các hệ quản trị phổ biến ở doanh nghiệp VN: PostgreSQL, BigQuery, SQL Server (T-SQL).
* **Module 2: Python cho Dữ liệu (Data Processing)**
  * Làm việc với API, JSON, Parquet, Avro.
  * Thư viện xử lý dữ liệu hiện đại: `Pandas`, **`Polars`** (xu hướng mới tốc độ cao), `PySpark`.
  * Lập trình hướng đối tượng cơ bản, Logging, Exception Handling và viết Unit Test cho pipeline.
* **Module 3: Data Modeling & Data Warehouse / Lakehouse**
  * OLTP vs OLAP, Normalization (3NF) vs Denormalization.
  * Dimensional Modeling: **Star Schema**, **Snowflake Schema**, Fact & Dimension tables, Slowly Changing Dimensions (**SCD Type 1, 2, 3**).
  * Kiến trúc hiện đại (2025-2026): **Medallion Architecture** (Bronze - Silver - Gold), Open Table Formats (**Apache Iceberg**, **Delta Lake**).
* **Module 4: Modern Data Stack & Orchestration (Điểm cộng lớn trong CV)**
  * **Workflow Orchestration:** Apache Airflow (DAGs, Operators, XComs) hoặc Dagster/Prefect.
  * **Transformation (ELT):** **dbt (data build tool)** — kỹ năng cực kỳ hot tại các công ty tech/fintech VN.
  * **Big Data & Streaming (Cơ bản):** Apache Spark architecture (Driver, Executor, Shuffle, Broadcast Join), Apache Kafka (Topic, Partition, Consumer Group).
* **Module 5: Hạ tầng & Công cụ thực chiến (DevOps cho DE)**
  * Linux command line cơ bản, Git/GitHub workflow.
  * **Docker & Docker Compose** (tự dựng môi trường local gồm Postgres + Airflow + Spark).
  * Cloud Fundamentals (AWS S3/Glue/Redshift hoặc GCP GCS/BigQuery/Dataflow).

### 3.2. Luyện tập LeetCode & SQL (Không cần Backend/Database riêng)
Do giới hạn không sử dụng server/database nặng, hệ thống sẽ áp dụng kiến trúc **Client-side & Public API**:
* **Lấy danh sách bài tập LeetCode qua API:**
  * Tích hợp các nguồn API mở hoặc proxy miễn phí (như `alfa-leetcode-api` hoặc danh sách tuyển chọn *Blind 75 / NeetCode 150 / Top SQL 50* lưu dạng JSON tĩnh kết hợp fetch chi tiết đề bài).
  * Lọc bài tập theo độ khó (`Easy`, `Medium`), chủ đề (`SQL`, `Array`, `Hash Map`, `Sliding Window`, `Tree`) và trạng thái làm bài (lưu tiến độ vào `localStorage`).
* **Trình soạn thảo & Chạy thử trực tiếp (Optional Client-side Sandbox):**
  * Tích hợp **Monaco Editor** (nhân của VS Code) để viết code Python/SQL.
  * *(Khuyến nghị)* Nhúng **SQL.js (SQLite WASM)** hoặc **DuckDB-WASM** chạy ngay trên trình duyệt để người dùng có thể viết và chạy câu lệnh SQL kiểm tra kết quả ngay lập tức mà không cần server.

---

## 4. Trợ lý AI tích hợp (Gemini API - BYOK)

* **Cơ chế hoạt động (Bring Your Own Key):**
  * Người dùng tự nhập **Gemini API Key** của mình trong mục Cài đặt. Key được lưu cục bộ tại `localStorage` của trình duyệt và gọi trực tiếp đến Google Generative AI API (hỗ trợ các model mới như `gemini-2.5-flash` cho tốc độ nhanh hoặc `gemini-2.5-pro` cho phân tích sâu).
* **Trợ lý nhận biết ngữ cảnh (Context-Aware AI Tutor):**
  * **Khi đang ở phân hệ Cờ vua:** Nút "Hỏi AI về thế cờ này" sẽ tự động đính kèm chuỗi **FEN hiện tại, PGN ván đấu và điểm đánh giá từ Stockfish** vào prompt. AI đóng vai trò Huấn luyện viên Cờ vua giải thích *tại sao* nước đi đó lại là Blunder hoặc kế hoạch trung cuộc tiếp theo là gì (bằng tiếng Việt dễ hiểu).
  * **Khi đang ở phân hệ Data Engineering / LeetCode:** Nút "Giải thích / Gợi ý" sẽ đính kèm bài học hoặc đề bài + đoạn code người dùng đang viết. AI đóng vai trò **Senior Data Engineer** gợi ý hướng tiếp cận (không giải hộ ngay nếu người dùng bật chế độ *Hint Mode*), review câu lệnh SQL hoặc đặt câu hỏi phỏng vấn giả lập (Mock Interview).

---

## 5. Gợi ý các Chức năng Bổ trợ (Tập trung đúng 2 mảng chính)

Các tính năng mở rộng dưới đây được chọn lọc kỹ để tăng hiệu quả học tập mà không làm loãng ứng dụng:

### 5.1. Dành cho Cờ vua
1. **Tactics Trainer (Giải thế cờ nhanh):** Tích hợp bộ dữ liệu Puzzle mở từ Lichess (dạng JSON/CSV rút gọn) để luyện chiến thuật 5-10 phút mỗi ngày theo chủ đề (Chiếu hết trong 2 nước, Đòn xiên, Bắt đôi).
2. **PGN / FEN Importer:** Cho phép dán link/PGN ván đấu bạn vừa chơi trên Chess.com hoặc Lichess vào web để dùng Stockfish + Gemini AI phân tích sâu bằng tiếng Việt.
3. **Blindfold / Coordinate Trainer:** Mini-game luyện nhớ tọa độ ô cờ (như `e4`, `f7`) giúp tăng tốc độ đọc sách cờ và tính toán biến.

### 5.2. Dành cho Data Engineering
1. **SQL & DE Mock Interviewer (Phỏng vấn thử với Gemini):** Chế độ mô phỏng buổi phỏng vấn Intern DE tại công ty Việt Nam (30 phút: 10 phút hỏi lý thuyết Data Modeling/ETL, 10 phút giải 1 bài SQL, 10 phút hỏi tình huống xử lý lỗi pipeline), cuối buổi AI chấm điểm và chỉ ra lỗ hổng kiến thức.
2. **JD Keyword Tracker (Checklist kỹ năng theo thị trường VN):** Một bảng checklist tương tác liệt kê các kỹ năng theo độ hot thực tế. Người dùng tick vào kỹ năng đã học, web tính % mức độ sẵn sàng đi thực tập và gợi ý dự án cá nhân (Portfolio Project) phù hợp.
3. **Data Architecture Flashcards:** Thẻ ghi nhớ nhanh (Spaced Repetition) cho các khái niệm hay bị hỏi lúc phỏng vấn (ví dụ: *Phân biệt `DELETE` vs `TRUNCATE` vs `DROP`*, *Spark Narrow vs Wide Transformation*, *Star vs Snowflake Schema*).

---

## 6. Đề xuất Tech Stack (Thuần Frontend, dễ triển khai)

* **Framework:** React (Vite) + TypeScript hoặc Next.js (Static Export).
* **Styling:** Tailwind CSS + `lucide-react` (icon tối giản, sắc nét).
* **Thư viện Cờ vua:**
  * `chess.js` (xử lý luật cờ, tạo FEN/PGN, kiểm tra nước đi hợp lệ).
  * `react-chessboard` hoặc `chessground` (thư viện bàn cờ mã nguồn mở của Lichess, cực kỳ mượt).
  * `Stockfish WASM` (chạy qua Web Worker từ link người dùng cấu hình).
* **Thư viện DE & Code:**
  * `@monaco-editor/react` (trình soạn thảo code/SQL).
  * `@duckdb/duckdb-wasm` (chạy SQL phân tích chuẩn OLAP ngay trên trình duyệt, cực kỳ hợp với Data Engineering).
* **Lưu trữ dữ liệu (Không cần Database):** `localStorage` hoặc `IndexedDB` (lưu lịch sử ván cờ, tiến độ học DE, danh sách bài LeetCode đã làm và Gemini API Key).
* **AI Integration:** `@google/genai` SDK gọi trực tiếp từ trình duyệt bằng API Key của người dùng.