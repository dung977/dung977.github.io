import { EXTRA_DE_FLASHCARDS } from './interviewDrills';

export interface TopicQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RoadmapTopic {
  id: string;
  title: string;
  demandTag: 'Bắt buộc' | 'Rất hay hỏi' | 'Điểm cộng CV';
  estimatedHours: number;
  summary: string;
  keyPoints: string[];
  codeTitle?: string;
  codeLanguage?: 'sql' | 'python' | 'yaml' | 'bash';
  codeExample?: string;
  vnInterviewTip: string;
  quiz: TopicQuizQuestion[];
}

export interface RoadmapModule {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  topics: RoadmapTopic[];
}

export interface JdSkillItem {
  id: string;
  name: string;
  category: 'SQL' | 'Python' | 'Modeling & DWH' | 'Pipeline & Big Data' | 'Cloud & DevOps';
  priority: 'Core' | 'Important' | 'Bonus';
  weight: number;
  vnNote: string;
}

export interface DEFlashcard {
  id: string;
  category: 'SQL' | 'Modeling' | 'Spark & Kafka' | 'Airflow & dbt' | 'Storage & Cloud';
  question: string;
  answer: string;
  followUpTip: string;
}

export const DE_ROADMAP_MODULES: RoadmapModule[] = [
  {
    id: 'mod-sql',
    order: 1,
    title: 'Module 1: SQL Nâng cao & Tối ưu Truy vấn',
    subtitle: 'Kỹ năng số 1 quyết định đậu/rớt vòng test kỹ thuật Intern DE tại Việt Nam',
    topics: [
      {
        id: 'sql-window-functions',
        title: 'Window Functions (ROW_NUMBER, RANK, DENSE_RANK, LEAD, LAG)',
        demandTag: 'Bắt buộc',
        estimatedHours: 6,
        summary:
          '90% bài test SQL tuyển Data Engineer Intern tại VN (MoMo, Shopee, VNG, One Mount, các ngân hàng) đều có ít nhất 1 câu dùng Window Function để tính Top-N theo nhóm, tỷ lệ tăng trưởng MoM/WoW, hoặc khử trùng lặp (deduplication).',
        keyPoints: [
          'Phân biệt rõ ROW_NUMBER() (1,2,3,4), RANK() (1,2,2,4 — nhảy số), và DENSE_RANK() (1,2,2,3 — không nhảy số).',
          'Hiểu thứ tự thực thi SQL: FROM -> WHERE -> GROUP BY -> HAVING -> WINDOW -> SELECT -> ORDER BY -> LIMIT (vì thế không lọc Window Function trực tiếp trong WHERE mà phải bọc CTE hoặc dùng QUALIFY trong BigQuery/Snowflake).',
          'Thành thạo Frame Clause: ROWS BETWEEN 6 PRECEDING AND CURRENT ROW để tính Moving Average 7 ngày hoặc Running Total.',
          'Dùng LAG() / LEAD() để so sánh doanh thu tháng hiện tại với tháng trước hoặc tính thời gian giữa 2 lần giao dịch liên tiếp của user.',
        ],
        codeTitle: 'Khử trùng lặp bản ghi mới nhất & tính doanh thu lũy kế',
        codeLanguage: 'sql',
        codeExample: `WITH dedup_orders AS (
  SELECT
    order_id,
    customer_id,
    order_date,
    amount,
    ROW_NUMBER() OVER (
      PARTITION BY order_id
      ORDER BY updated_at DESC
    ) AS rn
  FROM raw_orders
)
SELECT
  customer_id,
  order_date,
  amount,
  SUM(amount) OVER (
    PARTITION BY customer_id
    ORDER BY order_date
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM dedup_orders
WHERE rn = 1;`,
        vnInterviewTip:
          'Interviewer VN rất hay hỏi: "Bảng raw có nhiều dòng trùng order_id do Kafka bắn lặp, làm sao chỉ lấy bản ghi mới nhất bằng SQL?" — Câu trả lời chuẩn luôn là CTE + ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) rồi lọc rn = 1.',
        quiz: [
          {
            id: 'q-wf-1',
            question:
              'Với danh sách lương [100, 90, 90, 80] sắp xếp giảm dần, DENSE_RANK() sẽ trả về thứ hạng nào?',
            options: ['1, 2, 2, 4', '1, 2, 3, 4', '1, 2, 2, 3', '1, 1, 2, 3'],
            correctIndex: 2,
            explanation:
              'DENSE_RANK() gắn cùng hạng cho giá trị bằng nhau và KHÔNG bỏ qua số hạng tiếp theo (1, 2, 2, 3).',
          },
          {
            id: 'q-wf-2',
            question: 'Tại sao không thể viết WHERE ROW_NUMBER() OVER (...) = 1 trong PostgreSQL?',
            options: [
              'Vì PostgreSQL không hỗ trợ ROW_NUMBER()',
              'Vì mệnh đề WHERE chạy trước khi Window Function được tính toán',
              'Vì ROW_NUMBER() chỉ dùng được trong GROUP BY',
              'Vì cần thêm từ khóa DISTINCT trước WHERE',
            ],
            correctIndex: 1,
            explanation:
              'Thứ tự thực thi SQL: FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT (Window Functions). Do đó phải bọc trong CTE hoặc subquery.',
          },
        ],
      },
      {
        id: 'sql-ctes-joins',
        title: 'CTEs, Recursive CTEs & Bẫy NULL trong JOIN',
        demandTag: 'Bắt buộc',
        estimatedHours: 4,
        summary:
          'Viết SQL sạch, dễ đọc theo tư duy pipeline nhiều bước (CTE chaining) và tránh các lỗi kinh điển gây sai số liệu báo cáo như Fan-out Join hay NOT IN dính NULL.',
        keyPoints: [
          'Ưu tiên CTE (WITH ... AS) thay vì Subquery lồng nhiều tầng để đồng nghiệp dễ review code dbt/SQL.',
          'Điều kiện lọc bảng phải trong LEFT JOIN: đặt ở ON để giữ nguyên dòng bảng trái, đặt ở WHERE sẽ vô tình biến LEFT JOIN thành INNER JOIN!',
          'Cẩn thận NOT IN (SELECT col FROM t): nếu kết quả có bất kỳ giá trị NULL nào, toàn bộ NOT IN trả về rỗng -> luôn ưu tiên NOT EXISTS hoặc LEFT JOIN ... WHERE right.id IS NULL.',
          'Recursive CTE hữu ích để tạo Date Spine (chuỗi ngày liên tục) hoặc duyệt cây phân cấp nhân sự/danh mục.',
        ],
        codeTitle: 'Bẫy LEFT JOIN với điều kiện lọc ở ON vs WHERE',
        codeLanguage: 'sql',
        codeExample: `-- ĐÚNG: Giữ tất cả user VN, kể cả user chưa có đơn thành công nào
SELECT u.user_id, COUNT(o.order_id) AS completed_orders
FROM users u
LEFT JOIN orders o
  ON u.user_id = o.user_id
  AND o.status = 'COMPLETED'
WHERE u.country = 'VN'
GROUP BY u.user_id;`,
        vnInterviewTip:
          'Câu hỏi kinh điển ở vòng phỏng vấn kỹ thuật: "Đặt điều kiện o.status = \'COMPLETED\' ở ON khác gì đặt ở WHERE khi dùng LEFT JOIN?" — Hãy nhớ rõ ví dụ user có 0 đơn hàng!',
        quiz: [
          {
            id: 'q-cte-1',
            question:
              'Khi thực hiện LEFT JOIN bảng A và bảng B, nếu thêm điều kiện WHERE B.status = \'PAID\', kết quả sẽ tương đương với loại JOIN nào?',
            options: ['FULL OUTER JOIN', 'INNER JOIN', 'CROSS JOIN', 'RIGHT JOIN'],
            correctIndex: 1,
            explanation:
              'Những dòng không khớp từ B sẽ có B.status IS NULL và bị mệnh đề WHERE loại bỏ, khiến LEFT JOIN biến thành INNER JOIN.',
          },
        ],
      },
      {
        id: 'sql-optimization',
        title: 'Indexing, Execution Plan, Partitioning & Clustering',
        demandTag: 'Rất hay hỏi',
        estimatedHours: 5,
        summary:
          'Hiểu cách Database thực sự đọc dữ liệu từ ổ đĩa để biết vì sao một câu query chạy mất 3 phút trên bảng 50 triệu dòng và cách tối ưu xuống dưới 2 giây.',
        keyPoints: [
          'Đọc EXPLAIN ANALYZE (PostgreSQL): phân biệt Seq Scan (Full Table Scan) vs Index Scan vs Index Only Scan.',
          'B-Tree Index hoạt động hiệu quả với =, <, >, BETWEEN, LIKE \'abc%\', nhưng bị vô hiệu hóa nếu bọc cột trong hàm (ví dụ WHERE YEAR(created_at) = 2026 -> nên viết dạng range >= \'2026-01-01\' AND < \'2027-01-01\').',
          'Composite Index (a, b) tuân theo quy tắc Leftmost Prefix: hỗ trợ lọc (a) và (a, b), nhưng kém hiệu quả nếu chỉ lọc (b).',
          'Trong Data Warehouse (BigQuery/Snowflake/Spark): Partitioning chia nhỏ dữ liệu theo ngày (event_date) giúp giảm chi phí quét (Partition Pruning); Clustering sắp xếp dữ liệu bên trong mỗi partition theo cột hay lọc/join.',
        ],
        codeTitle: 'Tránh vô hiệu hóa Index khi lọc theo ngày (Sargable Query)',
        codeLanguage: 'sql',
        codeExample: `-- CHẬM: Hàm DATE() ngăn Postgres dùng B-Tree index trên created_at
-- SELECT * FROM transactions WHERE DATE(created_at) = '2026-05-01';

-- NHANH (Sargable): Dùng được Index Range Scan & Partition Pruning
SELECT transaction_id, user_id, amount
FROM transactions
WHERE created_at >= '2026-05-01 00:00:00'
  AND created_at <  '2026-05-02 00:00:00';`,
        vnInterviewTip:
          'Khi được hỏi "Làm sao tối ưu câu query chạy chậm?", hãy trả lời có cấu trúc 4 bước: (1) Xem EXPLAIN ANALYZE tìm bottleneck, (2) Bỏ SELECT * chỉ lấy cột cần thiết & lọc sớm trước khi JOIN, (3) Kiểm tra Partition/Index (tránh hàm lên cột index), (4) Tránh DISTINCT thừa hoặc Cartesian Join.',
        quiz: [
          {
            id: 'q-opt-1',
            question:
              'Trên bảng BigQuery được Partition theo cột event_date, cách nào giúp giảm lượng dữ liệu quét (bytes scanned) hiệu quả nhất?',
            options: [
              'Thêm LIMIT 10 vào cuối câu SELECT *',
              'Chỉ chọn các cột cần thiết và lọc trực tiếp trên cột event_date',
              'Dùng ORDER BY event_date DESC',
              'Đổi kiểu dữ liệu cột sang STRING',
            ],
            correctIndex: 1,
            explanation:
              'BigQuery là Columnar Storage hỗ trợ Partition Pruning: chọn ít cột giảm lượng cột đọc, lọc trên cột partition loại bỏ các phân vùng không liên quan. LIMIT không giảm bytes scanned!',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-python',
    order: 2,
    title: 'Module 2: Python cho Data Engineering',
    subtitle: 'Viết script ETL sạch, xử lý file cột Parquet, gọi API ổn định và tối ưu bộ nhớ',
    topics: [
      {
        id: 'py-pandas-polars',
        title: 'Pandas vs Polars & Định dạng File (Parquet, JSON, CSV)',
        demandTag: 'Bắt buộc',
        estimatedHours: 6,
        summary:
          'Intern DE không chỉ viết notebook phân tích mà phải xử lý file dữ liệu lớn (hàng trăm MB đến GB) không bị tràn RAM (OOM) bằng kỹ thuật chunking, kiểu dữ liệu tối ưu và Polars LazyFrame.',
        keyPoints: [
          'Tại sao DE luôn ưu tiên Apache Parquet thay vì CSV? Parquet là Columnar Storage (nén gọn hơn 5-10x, giữ nguyên schema/data types, hỗ trợ Predicate Pushdown & Column Pruning).',
          'Pandas: nắm vững merge/join, groupby/agg, xử lý missing values, vectorization (tránh vòng lặp iterrows() cực chậm!).',
          'Polars (xu hướng 2025-2026): viết bằng Rust, hỗ trợ đa luồng và Lazy API (scan_parquet -> filter -> group_by -> collect) giúp tối ưu query plan trước khi chạy.',
          'Đọc file lớn an toàn: dùng chunksize trong Pandas hoặc streaming trong Polars.',
        ],
        codeTitle: 'ETL xử lý Parquet bằng Polars Lazy API (nhanh & tiết kiệm RAM)',
        codeLanguage: 'python',
        codeExample: `import polars as pl

def aggregate_daily_revenue(input_path: str, output_path: str) -> None:
    lf = (
        pl.scan_parquet(input_path)
        .filter(pl.col("status") == "COMPLETED")
        .with_columns(pl.col("created_at").cast(pl.Date).alias("order_date"))
        .group_by(["order_date", "city"])
        .agg([
            pl.col("order_id").n_unique().alias("total_orders"),
            pl.col("amount").sum().alias("gross_revenue"),
        ])
    )
    lf.collect(streaming=True).write_parquet(output_path)`,
        vnInterviewTip:
          'Đề cập được sự khác nhau giữa Row-oriented (CSV, Avro — tốt cho write/streaming) và Column-oriented (Parquet, ORC — tốt cho analytical read/OLAP) sẽ ghi điểm rất cao với Hiring Manager.',
        quiz: [
          {
            id: 'q-py-1',
            question: 'Ưu điểm lớn nhất của định dạng Apache Parquet so với CSV trong Data Lake là gì?',
            options: [
              'Con người có thể mở đọc trực tiếp bằng Notepad',
              'Lưu trữ dạng cột (Columnar), giữ nguyên schema và nén dữ liệu hiệu quả cho truy vấn OLAP',
              'Không cần thư viện để đọc trong Python thuần',
              'Hỗ trợ cập nhật từng dòng (UPDATE single row) cực nhanh',
            ],
            correctIndex: 1,
            explanation:
              'Parquet lưu trữ theo cột (columnar), lưu sẵn metadata/schema và nén rất tốt, giúp Spark/BigQuery/DuckDB chỉ đọc đúng các cột cần thiết.',
          },
        ],
      },
      {
        id: 'py-etl-engineering',
        title: 'API Extraction, Logging, Error Handling & Clean ETL',
        demandTag: 'Rất hay hỏi',
        estimatedHours: 5,
        summary:
          'Khác biệt giữa code sinh viên và code Data Engineer thực chiến nằm ở khả năng chịu lỗi (resilience): retry có backoff, logging chuẩn thay vì print(), quản lý secrets bằng biến môi trường và tính Idempotency.',
        keyPoints: [
          'Gọi REST API thực chiến: xử lý pagination (cursor/offset), timeout, HTTP 429 Rate Limit và Exponential Backoff.',
          'Dùng thư viện logging chuẩn (INFO/WARNING/ERROR) thay vì print() để theo dõi trong Airflow logs.',
          'Không bao giờ hardcode mật khẩu DB / API Key trong code — dùng .env + os.getenv().',
          'Thiết kế ETL Idempotent: chạy lại pipeline cùng ngày 2026-05-01 nhiều lần vẫn cho ra đúng 1 kết quả, không bị nhân đôi dữ liệu (DELETE/INSERT theo partition hoặc MERGE/UPSERT).',
        ],
        codeTitle: 'Gọi API có Retry & Exponential Backoff an toàn',
        codeLanguage: 'python',
        codeExample: `import logging
import time
import requests

logger = logging.getLogger(__name__)

def fetch_with_retry(url: str, params: dict, max_retries: int = 3) -> dict:
    for attempt in range(1, max_retries + 1):
        try:
            resp = requests.get(url, params=params, timeout=15)
            if resp.status_code == 429:
                wait_sec = 2 ** attempt
                logger.warning("Rate limited (429). Sleeping %ss...", wait_sec)
                time.sleep(wait_sec)
                continue
            resp.raise_for_status()
            return resp.json()
        except requests.RequestException as exc:
            logger.error("Attempt %d/%d failed: %s", attempt, max_retries, exc)
            if attempt == max_retries:
                raise
            time.sleep(2 ** attempt)
    raise RuntimeError("Unreachable")`,
        vnInterviewTip:
          'Nếu bạn từng làm đồ án crawl/fetch API, hãy nhấn mạnh cách bạn xử lý khi API lỗi giữa chừng (retry, checkpoint, tránh ghi trùng dữ liệu) — đây chính là tư duy production của DE.',
        quiz: [
          {
            id: 'q-etl-1',
            question: 'Tính chất "Idempotency" trong Data Pipeline có nghĩa là gì?',
            options: [
              'Pipeline chạy song song trên nhiều máy chủ',
              'Chạy lại pipeline nhiều lần với cùng một đầu vào vẫn tạo ra đúng một kết quả không bị trùng lặp',
              'Pipeline tự động xóa toàn bộ database cũ mỗi ngày',
              'Chỉ chạy pipeline khi có dữ liệu streaming',
            ],
            correctIndex: 1,
            explanation:
              'Idempotency đảm bảo khi Airflow retry task hoặc bạn chạy backfill một ngày cũ, bảng đích không bị duplicate bản ghi.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-modeling',
    order: 3,
    title: 'Module 3: Data Modeling, DWH & Lakehouse',
    subtitle: 'Tư duy thiết kế kho dữ liệu chuẩn Kimball & kiến trúc Medallion hiện đại',
    topics: [
      {
        id: 'mod-oltp-olap-star',
        title: 'OLTP vs OLAP, Star Schema & Snowflake Schema',
        demandTag: 'Bắt buộc',
        estimatedHours: 5,
        summary:
          'Gần như 100% buổi phỏng vấn DE Intern sẽ yêu cầu thiết kế sơ đồ bảng (Data Model) cho một bài toán thực tế như thương mại điện tử (Shopee), ví điện tử (MoMo) hoặc đặt xe (Grab).',
        keyPoints: [
          'OLTP (MySQL/Postgres cho app): ưu tiên ghi nhanh, chuẩn hóa 3NF để tránh dư thừa và đảm bảo ACID. OLAP (BigQuery/ClickHouse/Redshift): ưu tiên đọc tổng hợp hàng tỷ dòng, phi chuẩn hóa có chủ đích.',
          'Star Schema (Kimball): 1 bảng Fact ở trung tâm (lưu sự kiện/đo lường như amount, quantity và khóa ngoại) nối trực tiếp tới các bảng Dimension (dim_user, dim_product, dim_date) — ít JOIN, query BI nhanh.',
          'Snowflake Schema: chuẩn hóa thêm các bảng Dimension (vd dim_product -> dim_category -> dim_department) giúp giảm dung lượng lưu trữ nhưng tăng số phép JOIN.',
          'Luôn xác định rõ Grain (độ chi tiết của 1 dòng trong bảng Fact, vd: 1 dòng = 1 sản phẩm trong 1 đơn hàng) TRƯỚC khi vẽ bảng!',
        ],
        codeTitle: 'Ví dụ Star Schema cơ bản cho E-Commerce',
        codeLanguage: 'sql',
        codeExample: `-- Grain: 1 row = 1 order line item
CREATE TABLE fact_order_items (
  order_item_sk BIGINT PRIMARY KEY,
  order_id      VARCHAR(50),
  date_key      INT,         -- FK -> dim_date (YYYYMMDD)
  customer_sk   BIGINT,      -- FK -> dim_customer (Surrogate Key)
  product_sk    BIGINT,      -- FK -> dim_product
  quantity      INT,
  unit_price    DECIMAL(18,2),
  discount_amt  DECIMAL(18,2)
);`,
        vnInterviewTip:
          'Khi bị hỏi thiết kế Data Warehouse cho bài toán bán hàng, hãy nói 4 bước Kimball: (1) Chọn Business Process, (2) Khai báo Grain, (3) Xác định Dimensions, (4) Xác định Facts. Nhà tuyển dụng sẽ đánh giá bạn học bài bản!',
        quiz: [
          {
            id: 'q-star-1',
            question: 'Tại sao Star Schema thường được ưu tiên hơn 3NF trong tầng Data Mart phục vụ BI Dashboard?',
            options: [
              'Vì Star Schema không cần khóa chính',
              'Vì giảm số lượng phép JOIN phức tạp, giúp truy vấn tổng hợp (OLAP) nhanh và dễ hiểu cho Data Analyst',
              'Vì Star Schema luôn tốn ít dung lượng ổ cứng hơn 3NF',
              'Vì chỉ Star Schema mới hỗ trợ lưu dữ liệu JSON',
            ],
            correctIndex: 1,
            explanation:
              'Star Schema phi chuẩn hóa bảng Dimension để đổi lấy tốc độ đọc nhanh và truy vấn đơn giản hơn cho các công cụ BI (PowerBI, Looker, Metabase).',
          },
        ],
      },
      {
        id: 'mod-scd-medallion',
        title: 'SCD (Type 1, 2, 3) & Kiến trúc Medallion (Bronze-Silver-Gold)',
        demandTag: 'Rất hay hỏi',
        estimatedHours: 4,
        summary:
          'Giải quyết bài toán dữ liệu chiều (Dimension) thay đổi theo thời gian và tổ chức phân tầng dữ liệu sạch sẽ trong Lakehouse hiện đại (2025-2026).',
        keyPoints: [
          'SCD Type 1: Ghi đè giá trị cũ (không lưu lịch sử, phù hợp sửa lỗi chính tả).',
          'SCD Type 2 (hay hỏi nhất!): Thêm dòng mới với Surrogate Key mới, cập nhật effective_from, effective_to và is_current = TRUE/FALSE để bảo toàn lịch sử (vd: khách hàng chuyển từ hạng Bạc lên Vàng).',
          'Medallion Architecture: Bronze (Raw — lưu nguyên trạng từ nguồn để dễ replay), Silver (Cleaned/Conformed — làm sạch, ép kiểu, khử trùng lặp, join cơ bản), Gold (Business/Mart — bảng Star Schema & KPI tổng hợp sẵn cho BI/ML).',
          'Open Table Formats (Apache Iceberg / Delta Lake): mang lại ACID Transactions, Time Travel và Schema Evolution ngay trên Object Storage giá rẻ (S3/GCS/MinIO).',
        ],
        codeTitle: 'Cấu trúc bảng dim_customer chuẩn SCD Type 2',
        codeLanguage: 'sql',
        codeExample: `CREATE TABLE dim_customer (
  customer_sk    BIGINT PRIMARY KEY, -- Surrogate Key (tự sinh)
  customer_id    VARCHAR(36),        -- Natural / Business Key
  city           VARCHAR(100),
  loyalty_tier   VARCHAR(20),
  effective_from TIMESTAMP NOT NULL,
  effective_to   TIMESTAMP,          -- NULL hoặc '9999-12-31' nếu đang hiệu lực
  is_current     BOOLEAN NOT NULL
);`,
        vnInterviewTip:
          'Nhớ phân biệt Surrogate Key (khóa nhân tạo do DWH sinh ra — bắt buộc khi làm SCD Type 2 vì 1 customer_id sẽ xuất hiện nhiều dòng) và Natural Key (ID gốc từ hệ thống nguồn).',
        quiz: [
          {
            id: 'q-scd-1',
            question:
              'Một khách hàng đổi địa chỉ từ Hà Nội sang TP.HCM và doanh nghiệp muốn báo cáo doanh thu năm ngoái vẫn tính cho Hà Nội. Cần dùng loại SCD nào?',
            options: ['SCD Type 0', 'SCD Type 1', 'SCD Type 2', 'SCD Type 3'],
            correctIndex: 2,
            explanation:
              'SCD Type 2 lưu trọn vẹn lịch sử thay đổi bằng cách đóng bản ghi cũ (effective_to, is_current = false) và chèn bản ghi mới.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-stack',
    order: 4,
    title: 'Module 4: Modern Data Stack (Airflow, dbt, Spark, Kafka)',
    subtitle: 'Bộ công cụ xuất hiện dày đặc trên JD Data Engineer Việt Nam 2026',
    topics: [
      {
        id: 'stack-airflow-dbt',
        title: 'Apache Airflow & dbt (ELT Transformation)',
        demandTag: 'Rất hay hỏi',
        estimatedHours: 8,
        summary:
          'Combo "quốc dân" của Modern Data Stack tại Việt Nam: Airflow điều phối lịch chạy & extract/load, còn dbt quản lý toàn bộ tầng SQL transformation có version control, lineage và automated data quality tests.',
        keyPoints: [
          'Airflow: hiểu DAG (Directed Acyclic Graph), Operator (PythonOperator, BashOperator, SQLExecuteQueryOperator), Sensor, XCom (chỉ truyền metadata nhỏ, KHÔNG truyền DataFrame lớn!), và sự khác nhau giữa logical_date vs thời điểm thực tế chạy.',
          'dbt (data build tool): mọi model là 1 câu SELECT, dùng {{ ref("stg_orders") }} để tự xây DAG phụ thuộc.',
          'dbt Materializations: view (nhẹ, tính lại khi query), table (rebuild toàn bộ), incremental (chỉ xử lý dữ liệu mới — cực quan trọng cho bảng lớn!).',
          'dbt Tests: kiểm tra tự động not_null, unique, accepted_values, relationships trước khi dữ liệu lên dashboard.',
        ],
        codeTitle: 'Ví dụ dbt Incremental Model chuẩn production',
        codeLanguage: 'sql',
        codeExample: `{{ config(materialized='incremental', unique_key='order_id') }}

SELECT
  order_id,
  user_id,
  amount,
  updated_at
FROM {{ ref('stg_orders') }}
{% if is_incremental() %}
  WHERE updated_at > (SELECT MAX(updated_at) FROM {{ this }})
{% endif %}`,
        vnInterviewTip:
          'Biết tự dựng project kết hợp Airflow + dbt + Postgres/BigQuery bằng Docker Compose là điểm cộng cực mạnh giúp CV Intern của bạn nổi bật vượt trội so với ứng viên chỉ biết viết query rời rạc.',
        quiz: [
          {
            id: 'q-dbt-1',
            question: 'Trong Apache Airflow, tại sao KHÔNG nên truyền một bảng dữ liệu 500MB qua XCom?',
            options: [
              'Vì XCom chỉ hỗ trợ kiểu số nguyên',
              'Vì XCom lưu trực tiếp vào Metadata Database (Postgres/MySQL) của Airflow, dễ gây quá tải hoặc lỗi kích thước',
              'Vì XCom tự xóa dữ liệu sau 1 giây',
              'Vì PythonOperator không đọc được XCom',
            ],
            correctIndex: 1,
            explanation:
              'XCom chỉ nên truyền đường dẫn file (ví dụ s3://bucket/path.parquet) hoặc thông số nhỏ, còn dữ liệu thực tế lưu trên Object Storage/DWH.',
          },
        ],
      },
      {
        id: 'stack-spark-kafka',
        title: 'Apache Spark (PySpark) & Apache Kafka Cơ bản',
        demandTag: 'Điểm cộng CV',
        estimatedHours: 7,
        summary:
          'Nắm vững kiến trúc xử lý phân tán của Spark và tư duy streaming của Kafka để tự tin ứng tuyển các tập đoàn lớn (VNG, Zalo, Viettel, Shopee, Ngân hàng).',
        keyPoints: [
          'Spark Architecture: Driver (lập kế hoạch DAG, quản lý SparkSession) điều phối các Executors trên Worker Nodes thực thi Tasks trên từng Partition.',
          'Lazy Evaluation: Transformations (filter, select, groupBy) chưa chạy ngay mà chỉ dựng DAG cho tới khi gặp Action (count, show, write).',
          'Narrow Transformation (map, filter — không trao đổi dữ liệu qua mạng) vs Wide Transformation (groupBy, join — gây Shuffle tốn I/O & network!).',
          'Tối ưu Join trong Spark: dùng Broadcast Join khi nối bảng Fact khổng lồ với bảng Dimension nhỏ (<10-50MB) để loại bỏ Shuffle.',
          'Kafka cơ bản: Producer gửi event vào Topic (chia thành nhiều Partition để scale song song), Consumer Group đọc dữ liệu (mỗi partition chỉ do tối đa 1 consumer trong cùng group đọc tại một thời điểm) và quản lý Offset.',
        ],
        codeTitle: 'PySpark Broadcast Join tránh Shuffle tốn kém',
        codeLanguage: 'python',
        codeExample: `from pyspark.sql import SparkSession
from pyspark.sql.functions import broadcast, col

spark = SparkSession.builder.appName("vn-de-demo").getOrCreate()

fact_sales = spark.read.parquet("s3://lake/silver/fact_sales/")
dim_store = spark.read.parquet("s3://lake/silver/dim_store/")

# Broadcast bảng dimension nhỏ tới mọi executor -> tránh full shuffle
enriched = fact_sales.join(
    broadcast(dim_store),
    on="store_id",
    how="left"
).filter(col("region") == "HCM")`,
        vnInterviewTip:
          'Với vị trí Intern, bạn không cần thuộc lòng cấu hình cluster 100 node, nhưng NHẤT ĐỊNH phải giải thích mạch lạc: Lazy Evaluation là gì, Narrow vs Wide Transformation, Shuffle là gì, và Broadcast Join giải quyết vấn đề gì.',
        quiz: [
          {
            id: 'q-spark-1',
            question: 'Phép biến đổi nào dưới đây trong Apache Spark là Wide Transformation (gây ra Shuffle)?',
            options: ['filter()', 'select()', 'withColumn()', 'groupBy().agg()'],
            correctIndex: 3,
            explanation:
              'groupBy().agg() buộc Spark gom các bản ghi cùng key từ nhiều partition khác nhau về chung một partition, tạo ra Shuffle qua mạng.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-cloud-vn',
    order: 5,
    title: 'Module 5: Docker, Cloud & Chinh phục Phỏng vấn DE VN',
    subtitle: 'Hạ tầng thực chiến, dự án Portfolio chuẩn JD và câu hỏi thực tế doanh nghiệp Việt Nam',
    topics: [
      {
        id: 'devops-docker-cloud',
        title: 'Docker Compose, Linux CLI, Git & Cloud Fundamentals (GCP / AWS)',
        demandTag: 'Rất hay hỏi',
        estimatedHours: 6,
        summary:
          'Khả năng tự đóng gói môi trường bằng Docker và làm việc thoải mái trên terminal Linux giúp bạn onboard nhanh ngay tuần đầu tiên đi thực tập.',
        keyPoints: [
          'Docker & Docker Compose: hiểu Image vs Container, Dockerfile, Volume (giữ dữ liệu DB không mất khi restart), Network giữa các container (airflow nối tới postgres qua service name).',
          'Linux CLI hằng ngày: grep, awk, head/tail, chmod, ps, curl, ssh, cron và kiểm tra dung lượng đĩa (df -h, du -sh).',
          'Git Workflow: branch, pull request, rebase vs merge, .gitignore (tuyệt đối không commit file .env hay data .csv/.parquet nặng lên GitHub!).',
          'Cloud Core Map (chỉ cần chọn sâu 1 nền tảng rồi ánh xạ sang nền tảng khác): Object Storage (S3 / GCS), Serverless DWH (BigQuery / Redshift), Managed ETL/Spark (AWS Glue / GCP Dataproc).',
        ],
        codeTitle: 'Docker Compose tối giản dựng Postgres + Adminer cho Lab DE',
        codeLanguage: 'yaml',
        codeExample: `services:
  postgres-dwh:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: de_intern
      POSTGRES_PASSWORD: \${PG_PASSWORD}
      POSTGRES_DB: warehouse
    ports:
      - "5432:5432"
    volumes:
      - pg_data:/var/lib/postgresql/data

volumes:
  pg_data:`,
        vnInterviewTip:
          'Các công ty product/startup tại VN dùng GCP (BigQuery + GCS + Cloud Composer) cực nhiều; các công ty outsourcing/enterprise dùng AWS (S3 + Glue + Redshift) hoặc Azure (ADF + Databricks). Nắm BigQuery + Docker là lợi thế rất lớn.',
        quiz: [
          {
            id: 'q-doc-1',
            question: 'Trong Docker Compose, thành phần nào giúp dữ liệu PostgreSQL không bị mất khi chạy docker compose down và khởi động lại?',
            options: ['ENV', 'PORTS', 'VOLUMES', 'ENTRYPOINT'],
            correctIndex: 2,
            explanation:
              'Docker Volumes lưu trữ dữ liệu bền vững ngoài vòng đời của Container.',
          },
        ],
      },
      {
        id: 'vn-portfolio-interview',
        title: 'Blueprint Portfolio Project & Chiến lược Phỏng vấn Intern VN',
        demandTag: 'Bắt buộc',
        estimatedHours: 4,
        summary:
          'Cách xây 1-2 dự án End-to-End có kiến trúc rõ ràng (thay vì 5 notebook phân tích rời rạc) và bộ câu hỏi thực tế hay gặp tại ITviec / TopDev.',
        keyPoints: [
          'Dự án gợi ý #1 (Batch ELT Modern Stack): Thu thập dữ liệu thời tiết / giá vàng / chứng khoán VN theo lịch bằng Airflow -> lưu file Parquet lên MinIO/GCS (Bronze) -> load vào Postgres/BigQuery -> biến đổi Star Schema + SCD Type 2 + Data Quality Tests bằng dbt -> vẽ dashboard Metabase/Looker Studio.',
          'Dự án gợi ý #2 (Streaming Lakehouse): Giả lập clickstream/giao dịch thương mại điện tử đẩy vào Kafka -> PySpark Structured Streaming đọc & tổng hợp theo cửa sổ thời gian (Windowing) -> ghi xuống Delta Lake/Iceberg.',
          'README GitHub chuẩn Senior: Phải có sơ đồ Architecture Diagram, Data Model (ERD Star Schema), hướng dẫn chạy 1 lệnh `docker compose up`, và phần giải thích các quyết định kỹ thuật (ví dụ: vì sao dùng Parquet, xử lý duplicate ra sao).',
          'Câu hỏi tình huống phỏng vấn VN hay gặp: "Sáng thứ 2 dashboard doanh thu bị lệch 20% hoặc trống dữ liệu, bạn kiểm tra theo thứ tự nào?" -> Kiểm tra Airflow DAG/logs -> check freshness nguồn -> check duplicate/null ở tầng staging -> kiểm tra logic JOIN/timezone (UTC vs ICT UTC+7!).',
        ],
        vnInterviewTip:
          'Mẹo cực thực tế ở VN: Lỗi lệch múi giờ UTC vs Asia/Ho_Chi_Minh (UTC+7) khiến báo cáo doanh thu cuối ngày bị nhảy sang ngày hôm sau là câu chuyện thực chiến mà 9/10 team DE tại Việt Nam đều từng gặp!',
        quiz: [
          {
            id: 'q-vn-1',
            question:
              'Nếu pipeline chạy hàng ngày nhưng dashboard sáng nay báo doanh thu tăng gấp đôi bất thường, nguyên nhân phổ biến nhất cần kiểm tra đầu tiên là gì?',
            options: [
              'Màn hình người xem bị lỗi hiển thị',
              'Pipeline bị chạy lặp (không Idempotent) hoặc Fan-out JOIN làm nhân đôi bản ghi',
              'Cần nâng cấp RAM máy chủ BI ngay lập tức',
              'Đổi từ Star Schema sang 3NF',
            ],
            correctIndex: 1,
            explanation:
              'Doanh thu tăng gấp đôi đột ngột hầu như luôn do duplicate ingestion (chạy lại job không xóa partition cũ) hoặc phép JOIN nhiều-nhiều (many-to-many fan-out).',
          },
        ],
      },
    ],
  },
];

export const VN_JD_SKILLS: JdSkillItem[] = [
  { id: 'jd-sql-core', name: 'SQL (JOIN, GROUP BY, CTE, Subquery)', category: 'SQL', priority: 'Core', weight: 14, vnNote: '100% JD yêu cầu, test đầu vào bắt buộc' },
  { id: 'jd-sql-wf', name: 'Window Functions (ROW_NUMBER, LAG/LEAD, RANK)', category: 'SQL', priority: 'Core', weight: 12, vnNote: 'Xuất hiện ở 90% đề test DE Intern VN' },
  { id: 'jd-sql-opt', name: 'Query Optimization (Index, Execution Plan, Partition)', category: 'SQL', priority: 'Important', weight: 8, vnNote: 'Hay hỏi ở vòng phỏng vấn kỹ thuật' },
  { id: 'jd-py-core', name: 'Python cơ bản (OOP, Logging, API Requests)', category: 'Python', priority: 'Core', weight: 10, vnNote: 'Ngôn ngữ chính viết ETL script' },
  { id: 'jd-py-df', name: 'Pandas / Polars & định dạng Parquet/JSON', category: 'Python', priority: 'Core', weight: 9, vnNote: 'Xử lý dữ liệu bảng & tối ưu file' },
  { id: 'jd-py-dsa', name: 'DSA Cơ bản (Array, Hash Map, String, Two Pointers)', category: 'Python', priority: 'Important', weight: 6, vnNote: 'Thường có 1-2 câu LeetCode Easy/Medium' },
  { id: 'jd-model-star', name: 'OLTP vs OLAP & Star / Snowflake Schema', category: 'Modeling & DWH', priority: 'Core', weight: 10, vnNote: 'Câu hỏi nền tảng thiết kế DWH' },
  { id: 'jd-model-scd', name: 'SCD Type 1 / Type 2 & Surrogate Keys', category: 'Modeling & DWH', priority: 'Important', weight: 7, vnNote: 'Rất hay hỏi trong bài toán khách hàng/sản phẩm' },
  { id: 'jd-model-medallion', name: 'Medallion Architecture (Bronze / Silver / Gold)', category: 'Modeling & DWH', priority: 'Important', weight: 5, vnNote: 'Chuẩn kiến trúc Lakehouse 2025-2026' },
  { id: 'jd-airflow', name: 'Apache Airflow (DAGs, Operators, Idempotency)', category: 'Pipeline & Big Data', priority: 'Important', weight: 8, vnNote: 'Công cụ orchestration phổ biến nhất VN' },
  { id: 'jd-dbt', name: 'dbt (Models, Ref, Tests, Incremental)', category: 'Pipeline & Big Data', priority: 'Important', weight: 7, vnNote: 'Điểm cộng cực lớn ở fintech & startup' },
  { id: 'jd-spark', name: 'Apache Spark / PySpark (Architecture, Shuffle, Join)', category: 'Pipeline & Big Data', priority: 'Bonus', weight: 6, vnNote: 'Lợi thế lớn ở tập đoàn/bank/ecommerce lớn' },
  { id: 'jd-kafka', name: 'Apache Kafka cơ bản (Topic, Partition, Consumer Group)', category: 'Pipeline & Big Data', priority: 'Bonus', weight: 4, vnNote: 'Cần nắm khái niệm cho bài toán streaming' },
  { id: 'jd-docker', name: 'Docker & Docker Compose', category: 'Cloud & DevOps', priority: 'Important', weight: 7, vnNote: 'Dựng môi trường dev & đóng gói dự án CV' },
  { id: 'jd-git-linux', name: 'Git Workflow & Linux CLI cơ bản', category: 'Cloud & DevOps', priority: 'Core', weight: 6, vnNote: 'Kỹ năng làm việc nhóm hằng ngày' },
  { id: 'jd-cloud', name: 'Cloud DWH/Storage (BigQuery/GCS hoặc AWS S3/Glue)', category: 'Cloud & DevOps', priority: 'Bonus', weight: 6, vnNote: 'Biết 1 nền tảng là lợi thế cạnh tranh rõ rệt' },
];

export const DE_FLASHCARDS: DEFlashcard[] = [
  {
    id: 'fc-1',
    category: 'SQL',
    question: 'Phân biệt DELETE, TRUNCATE và DROP trong SQL?',
    answer:
      '• DELETE (DML): Xóa từng dòng có thể kèm WHERE, ghi transaction log từng dòng nên chậm hơn và có thể ROLLBACK.\n• TRUNCATE (DDL): Xóa toàn bộ dữ liệu trong bảng cực nhanh (giải phóng data pages), giữ lại cấu trúc bảng, thường reset AUTO_INCREMENT.\n• DROP (DDL): Xóa sạch cả dữ liệu lẫn cấu trúc/schema/index của bảng khỏi database.',
    followUpTip: 'Trong PostgreSQL, TRUNCATE thực chất vẫn có thể ROLLBACK nếu nằm trong một transaction block (BEGIN...ROLLBACK).',
  },
  {
    id: 'fc-2',
    category: 'SQL',
    question: 'Sự khác nhau giữa WHERE và HAVING?',
    answer:
      '• WHERE lọc từng dòng (row-level) TRƯỚC khi thực hiện GROUP BY; không thể dùng hàm tổng hợp (SUM, COUNT) trong WHERE.\n• HAVING lọc theo nhóm (group-level) SAU khi GROUP BY đã gom nhóm; dùng để lọc trên kết quả hàm tổng hợp (vd: HAVING COUNT(*) > 5).',
    followUpTip: 'Luôn cố gắng đẩy điều kiện lọc không cần aggregate lên WHERE thay vì HAVING để giảm lượng dữ liệu phải gom nhóm.',
  },
  {
    id: 'fc-3',
    category: 'SQL',
    question: 'UNION khác UNION ALL ở điểm nào? Cái nào nhanh hơn?',
    answer:
      '• UNION gộp kết quả 2 truy vấn và tự động loại bỏ các dòng trùng lặp (phải sort/hash để dedup -> tốn CPU/RAM hơn).\n• UNION ALL gộp toàn bộ kể cả dòng trùng lặp -> nhanh hơn nhiều.\n• Thực tế DE: Luôn mặc định dùng UNION ALL trừ khi thực sự cần khử trùng.',
    followUpTip: 'Cả 2 yêu cầu số lượng cột và kiểu dữ liệu tương ứng giữa các câu SELECT phải khớp nhau.',
  },
  {
    id: 'fc-4',
    category: 'SQL',
    question: 'Phân biệt ROW_NUMBER(), RANK() và DENSE_RANK()?',
    answer:
      'Với điểm [100, 95, 95, 90]:\n• ROW_NUMBER(): 1, 2, 3, 4 (luôn duy nhất, không quan tâm bằng nhau).\n• RANK(): 1, 2, 2, 4 (bằng nhau cùng hạng, nhảy cóc hạng 3).\n• DENSE_RANK(): 1, 2, 2, 3 (bằng nhau cùng hạng, không nhảy cóc).',
    followUpTip: 'Nếu đề yêu cầu "Top 3 mức lương cao nhất (tính cả người đồng hạng)", hãy dùng DENSE_RANK() <= 3.',
  },
  {
    id: 'fc-5',
    category: 'Modeling',
    question: 'OLTP và OLAP khác nhau như thế nào?',
    answer:
      '• OLTP (Online Transaction Processing): Phục vụ ứng dụng giao dịch hằng ngày (INSERT/UPDATE/DELETE nhỏ, nhanh, nhiều user đồng thời), chuẩn hóa 3NF, lưu trữ theo dòng (Row-oriented: Postgres, MySQL).\n• OLAP (Online Analytical Processing): Phục vụ phân tích & báo cáo tổng hợp trên dữ liệu lịch sử khổng lồ, phi chuẩn hóa (Star Schema), lưu trữ theo cột (Columnar: BigQuery, Snowflake, ClickHouse).',
    followUpTip: 'Không bao giờ chạy query báo cáo nặng trực tiếp trên database OLTP production vì sẽ gây lock và làm sập app!',
  },
  {
    id: 'fc-6',
    category: 'Modeling',
    question: 'Star Schema vs Snowflake Schema: Khi nào chọn cái nào?',
    answer:
      '• Star Schema: Bảng Fact nối trực tiếp các Dimension phi chuẩn hóa. Ưu điểm: ít JOIN, tốc độ query nhanh, BI user dễ dùng. Nhược điểm: hơi dư thừa dữ liệu text ở bảng Dimension.\n• Snowflake Schema: Tách Dimension thành nhiều bảng con chuẩn hóa. Ưu điểm: tiết kiệm dung lượng, dễ bảo trì thuộc tính chung. Nhược điểm: nhiều JOIN hơn, query phức tạp hơn.',
    followUpTip: 'Trong Data Warehouse hiện đại (ổ cứng rẻ, compute đắt), Star Schema hầu như luôn là lựa chọn mặc định.',
  },
  {
    id: 'fc-7',
    category: 'Modeling',
    question: 'SCD Type 1, Type 2 và Type 3 khác nhau thế nào?',
    answer:
      '• Type 1: Ghi đè giá trị cũ -> không giữ lịch sử.\n• Type 2: Chèn thêm dòng mới với Surrogate Key mới + effective_from, effective_to, is_current -> giữ trọn lịch sử thay đổi.\n• Type 3: Thêm cột mới (vd: previous_city, current_city) -> chỉ giữ được 1 mốc lịch sử gần nhất.',
    followUpTip: 'Trong dbt, bạn có thể implement SCD Type 2 cực gọn bằng tính năng `dbt snapshot`.',
  },
  {
    id: 'fc-8',
    category: 'Modeling',
    question: 'Kiến trúc Medallion (Bronze - Silver - Gold) gồm những tầng nào?',
    answer:
      '• Bronze (Raw): Dữ liệu thô nguyên bản từ nguồn (append-only), giúp audit và chạy lại pipeline khi logic thay đổi.\n• Silver (Cleaned/Enriched): Đã làm sạch, ép kiểu, xử lý NULL, khử trùng lặp và chuẩn hóa bảng.\n• Gold (Curated/Mart): Dữ liệu tổng hợp theo nghiệp vụ (Star Schema, KPI tables) phục vụ trực tiếp BI Dashboard hoặc ML.',
    followUpTip: 'Giữ nguyên dữ liệu thô ở tầng Bronze giúp bạn không phải gọi lại API hay query lại DB nguồn khi cần sửa bug logic.',
  },
  {
    id: 'fc-9',
    category: 'Spark & Kafka',
    question: 'Narrow Transformation vs Wide Transformation trong Spark?',
    answer:
      '• Narrow (map, filter, select): Mỗi partition đầu ra chỉ phụ thuộc vào đúng 1 partition đầu vào -> không cần trao đổi dữ liệu qua mạng (không có Shuffle).\n• Wide (groupBy, join, distinct, repartition): Partition đầu ra cần dữ liệu từ nhiều partition đầu vào -> gây Shuffle (ghi đĩa + truyền qua mạng), là nguyên nhân chậm phổ biến nhất trong Spark.',
    followUpTip: 'Mỗi Wide Transformation tạo ra một Stage boundary mới trong Spark Execution Plan.',
  },
  {
    id: 'fc-10',
    category: 'Spark & Kafka',
    question: 'Data Skew trong Spark là gì và cách xử lý cơ bản?',
    answer:
      'Data Skew xảy ra khi một vài key (ví dụ user_id = NULL hoặc khách hàng VIP lớn) chiếm 80% dữ liệu, làm 1 Executor bị nghẽn chạy mãi trong khi các Executor khác đã xong (straggler task).\n• Cách xử lý: Lọc bỏ/tách NULL trước khi join, dùng Broadcast Join nếu 1 bảng nhỏ, bật AQE (Adaptive Query Execution), hoặc dùng kỹ thuật Salting (gắn hậu tố ngẫu nhiên cho hot key).',
    followUpTip: 'Spark 3+ bật sẵn AQE (`spark.sql.adaptive.skewJoin.enabled=true`) giúp tự động chia nhỏ partition bị skew.',
  },
  {
    id: 'fc-11',
    category: 'Spark & Kafka',
    question: 'Kafka Partition và Consumer Group hoạt động cùng nhau ra sao?',
    answer:
      '• Một Topic được chia thành N Partition để lưu trữ và xử lý song song.\n• Trong cùng một Consumer Group, mỗi Partition chỉ được gán cho TỐI ĐA 1 Consumer đọc tại một thời điểm (để đảm bảo thứ tự message trong partition).\n• Do đó, số Consumer hữu ích tối đa trong 1 group bằng đúng số Partition của Topic (thêm Consumer nữa sẽ ở trạng thái idle!).',
    followUpTip: 'Muốn giữ đúng thứ tự tất cả sự kiện của 1 user, hãy set `user_id` làm Partition Key khi Producer gửi message.',
  },
  {
    id: 'fc-12',
    category: 'Airflow & dbt',
    question: 'ETL khác ELT ở điểm nào? Tại sao Modern Data Stack chuộng ELT?',
    answer:
      '• ETL (Extract -> Transform -> Load): Biến đổi dữ liệu ở server trung gian trước khi nạp vào DWH (phù hợp thời xưa khi DWH đắt và yếu).\n• ELT (Extract -> Load -> Transform): Nạp thẳng dữ liệu thô vào Cloud DWH/Lakehouse (BigQuery, Snowflake) rồi tận dụng sức mạnh tính toán phân tán + SQL (dbt) để biến đổi ngay trong kho.',
    followUpTip: 'Ngoại lệ: Dữ liệu nhạy cảm PII (CCCD, mật khẩu) vẫn cần mask/hash TRƯỚC khi load lên Cloud (kiểu EtLT).',
  },
  {
    id: 'fc-13',
    category: 'Airflow & dbt',
    question: 'dbt Incremental Model hoạt động thế nào và cần lưu ý gì?',
    answer:
      'Thay vì xóa đi xây lại toàn bộ bảng mỗi lần chạy, Incremental Model chỉ đọc các bản ghi mới hơn mốc MAX(updated_at) hiện có rồi INSERT/MERGE vào bảng đích, tiết kiệm chi phí compute.\n• Lưu ý: Cần cấu hình `unique_key` để tránh trùng khi có dữ liệu đến muộn (late-arriving data) và định kỳ chạy `--full-refresh` nếu thay đổi schema/logic lớn.',
    followUpTip: 'Hãy dùng lookback window (ví dụ trừ đi 2-3 ngày trước MAX(updated_at)) để bắt trọn dữ liệu đến muộn.',
  },
  {
    id: 'fc-14',
    category: 'Storage & Cloud',
    question: 'Phân biệt Partitioning và Clustering trong BigQuery / Data Warehouse?',
    answer:
      '• Partitioning: Chia vật lý bảng thành các phân vùng độc lập (thường theo ngày `event_date`). Khi lọc đúng ngày, engine bỏ qua hoàn toàn các partition khác.\n• Clustering: Sắp xếp dữ liệu bên trong mỗi partition theo 1–4 cột hay lọc/join (ví dụ `country`, `user_id`), giúp tối ưu thêm tốc độ quét và gom nhóm.',
    followUpTip: 'BigQuery cho phép tối đa 1 cột Partition và tối đa 4 cột Cluster (thứ tự cột cluster đi từ độ lọc phổ biến nhất trước).',
  },
  ...EXTRA_DE_FLASHCARDS,
];
