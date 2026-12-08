import type { DEFlashcard, TopicQuizQuestion } from './roadmap';

export interface DECaseStudy {
  id: string;
  title: string;
  companyStyle: 'Fintech / E-Wallet (MoMo, ZaloPay)' | 'E-Commerce (Shopee, Tiki)' | 'Big Data / Telecom (VNG, Viettel)' | 'Banking / Enterprise';
  category: 'Data Modeling' | 'SQL Optimization' | 'Pipeline Debugging' | 'Streaming & Lakehouse';
  difficulty: 'Intern / Fresher' | 'Fresher / Junior' | 'Junior+';
  scenario: string;
  requirements: string[];
  structuredAnswer: string[];
  followUpQuestions: string[];
}

export const EXTRA_DE_FLASHCARDS: DEFlashcard[] = [
  {
    id: 'fc-15',
    category: 'SQL',
    question: 'Phân biệt Hash Join, Nested Loop Join và Sort-Merge Join trong Database?',
    answer:
      '• Nested Loop Join: Vòng lặp lồng nhau — cực nhanh khi bảng ngoài nhỏ và bảng trong có Index trên cột join.\n• Hash Join: Xây Hash Table từ bảng nhỏ hơn trong RAM rồi duyệt bảng lớn để khớp — tối ưu nhất cho equi-join (=) hai bảng lớn không có index.\n• Sort-Merge Join: Sắp xếp cả 2 bảng theo key rồi quét tuyến tính — cực mạnh khi dữ liệu đã được sắp xếp sẵn hoặc cần join bất đẳng thức (<, >).',
    followUpTip: 'Khi đọc EXPLAIN ANALYZE thấy Nested Loop trên 2 bảng hàng triệu dòng mà thiếu Index, đó chính là nguyên nhân câu query treo nhiều phút!',
  },
  {
    id: 'fc-16',
    category: 'SQL',
    question: 'ACID và 4 mức cô lập giao dịch (Transaction Isolation Levels) trong PostgreSQL/SQL?',
    answer:
      '• ACID: Atomicity (tất cả hoặc không gì cả), Consistency (tuân thủ ràng buộc), Isolation (cô lập giao dịch đồng thời), Durability (bền vững sau khi commit).\n• 4 mức Isolation (từ thấp đến cao): Read Uncommitted -> Read Committed (mặc định Postgres, tránh Dirty Read) -> Repeatable Read (tránh Non-Repeatable Read) -> Serializable (chặn cả Phantom Read, chậm nhất).',
    followUpTip: 'Nhớ phân biệt Dirty Read (đọc dữ liệu chưa commit), Non-Repeatable Read (đọc lại 1 dòng thấy giá trị đổi) và Phantom Read (đọc lại 1 khoảng thấy xuất hiện thêm dòng mới).',
  },
  {
    id: 'fc-17',
    category: 'SQL',
    question: 'Clustered Index khác Non-Clustered Index ở điểm nào?',
    answer:
      '• Clustered Index: Quyết định trực tiếp thứ tự lưu trữ vật lý các dòng dữ liệu trên ổ đĩa (mỗi bảng chỉ có TỐI ĐA 1 Clustered Index — thường là Primary Key trong MySQL InnoDB / SQL Server).\n• Non-Clustered Index: Cấu trúc B-Tree riêng chứa khóa index + con trỏ trỏ về dòng dữ liệu thật (1 bảng có thể có nhiều Non-Clustered Index; có thể cần thêm bước Lookup nếu không phải Covering Index).',
    followUpTip: 'Trong PostgreSQL, mọi index mặc định đều là Non-Clustered (Heap table), trừ khi chạy lệnh CLUSTER thủ công.',
  },
  {
    id: 'fc-18',
    category: 'SQL',
    question: 'Tại sao NOT IN dễ trả về kết quả rỗng (bug ngầm) và cách sửa?',
    answer:
      'SQL dùng logic 3 trạng thái (TRUE, FALSE, UNKNOWN). Biểu thức `x NOT IN (1, 2, NULL)` tương đương `x != 1 AND x != 2 AND x != NULL`, mà `x != NULL` luôn là UNKNOWN nên cả mệnh đề thành FALSE/UNKNOWN -> trả về 0 dòng!\n• Cách sửa: Luôn ưu tiên `NOT EXISTS (...)` hoặc `LEFT JOIN ... WHERE right.id IS NULL`, hoặc lọc `WHERE col IS NOT NULL` bên trong subquery.',
    followUpTip: 'Đây là một trong 3 cái bẫy SQL phổ biến nhất khiến ứng viên mất điểm tuyệt đối trong bài test online!',
  },
  {
    id: 'fc-19',
    category: 'Modeling',
    question: '3 loại bảng Fact phổ biến theo chuẩn Kimball là gì?',
    answer:
      '1) Transaction Fact: Lưu từng sự kiện tại 1 thời điểm (vd: 1 dòng = 1 giao dịch thanh toán, 1 click) — chi tiết nhất.\n2) Periodic Snapshot Fact: Chụp trạng thái định kỳ cuối ngày/cuối tháng (vd: số dư tài khoản ngân hàng cuối mỗi ngày, tồn kho cuối ngày).\n3) Accumulating Snapshot Fact: Theo dõi vòng đời quy trình có nhiều mốc thời gian (vd: đơn hàng có ordered_at, paid_at, shipped_at, delivered_at — dòng được update khi quy trình tiến triển).',
    followUpTip: 'Ví dụ thực tế ở VN: Ví điện tử cần Transaction Fact cho bảng `fact_transfers` VÀ Periodic Snapshot Fact cho `fact_daily_wallet_balance`!',
  },
  {
    id: 'fc-20',
    category: 'Modeling',
    question: 'Surrogate Key vs Natural Key: Tại sao Data Warehouse cần Surrogate Key?',
    answer:
      '• Natural (Business) Key: Khóa sinh ra từ hệ thống nguồn (vd: CCCD, `order_code`, `user_id`).\n• Surrogate Key: Khóa nhân tạo (số nguyên tự tăng hoặc Hash MD5/SHA256 trong dbt) do DWH tạo ra.\n• Lý do bắt buộc: (1) Hỗ trợ SCD Type 2 (1 Natural Key có nhiều phiên bản theo thời gian), (2) Tích hợp nhiều hệ thống nguồn có thể trùng ID, (3) Bảo vệ DWH nếu nghiệp vụ đổi định dạng mã nguồn, (4) Join bằng INT nhanh hơn VARCHAR.',
    followUpTip: 'Trong dbt, hay dùng macro `dbt_utils.generate_surrogate_key([\'customer_id\', \'effective_from\'])`.',
  },
  {
    id: 'fc-21',
    category: 'Modeling',
    question: 'Conformed Dimension và Factless Fact Table là gì?',
    answer:
      '• Conformed Dimension: Bảng Dimension dùng chung thống nhất trên nhiều Data Mart (vd: `dim_date`, `dim_customer`) giúp so sánh số liệu giữa team Sales và team Marketing mà không bị lệch định nghĩa.\n• Factless Fact Table: Bảng Fact không có cột đo lường số học (chỉ gồm các khóa ngoại), dùng để ghi nhận sự kiện xảy ra như điểm danh sinh viên (`fact_attendance`) hoặc chiến dịch khuyến mãi áp dụng cho sản phẩm nào.',
    followUpTip: 'Trả lời được 2 thuật ngữ này trong buổi phỏng vấn Data Modeling sẽ gây ấn tượng cực mạnh với Senior DE!',
  },
  {
    id: 'fc-22',
    category: 'Spark & Kafka',
    question: 'Phân biệt repartition() và coalesce() trong Apache Spark?',
    answer:
      '• repartition(n): Có thể TĂNG hoặc GIẢM số partition, luôn thực hiện Full Shuffle qua mạng nhưng tạo ra các partition có kích thước cân bằng đều nhau.\n• coalesce(n): Chỉ dùng để GIẢM số partition bằng cách gộp các partition cục bộ trên cùng worker -> tránh Full Shuffle (nhanh hơn nhiều), nhưng dễ gây lệch kích thước (skew) nếu giảm quá mạnh.',
    followUpTip: 'Mẹo thực tế: Trước khi ghi file Parquet ra S3/GCS, dùng `coalesce()` để gộp tránh Small Files Problem (hoặc `repartition(col("date"))` nếu cần chia đều theo ngày).',
  },
  {
    id: 'fc-23',
    category: 'Spark & Kafka',
    question: 'Spark cache() khác persist() như thế nào? Khi nào nên dùng?',
    answer:
      '• cache() thực chất là viết tắt của persist(StorageLevel.MEMORY_AND_DISK) cho DataFrame.\n• persist(level) cho phép chọn linh hoạt mức lưu trữ (MEMORY_ONLY, MEMORY_AND_DISK_SER, DISK_ONLY...).\n• Chỉ nên dùng khi một DataFrame trung gian tốn chi phí tính toán được tái sử dụng NHIỀU LẦN trong cùng một job (vd: nhánh ghi ra 2 bảng đích hoặc dùng trong vòng lặp ML) — và nhớ gọi `unpersist()` sau khi dùng xong để giải phóng RAM!',
    followUpTip: 'Cache bừa bãi DataFrame chỉ dùng 1 lần sẽ làm chậm job và dễ gây Out-Of-Memory (OOM) trên Executor.',
  },
  {
    id: 'fc-24',
    category: 'Spark & Kafka',
    question: 'CDC (Change Data Capture) & Debezium hoạt động thế nào? Tại sao tốt hơn Batch Polling?',
    answer:
      '• Batch Polling (`SELECT * WHERE updated_at > last_run`): Gây tải lên DB nguồn, bỏ sót lệnh `DELETE` (hard delete), và có độ trễ lớn.\n• Log-based CDC (Debezium): Đọc trực tiếp Transaction Log (PostgreSQL WAL / MySQL Binlog) và đẩy mọi thay đổi INSERT/UPDATE/DELETE sang Kafka gần thời gian thực -> gần như không ảnh hưởng hiệu năng DB production và bắt được cả lệnh DELETE!',
    followUpTip: 'Nhớ xử lý sự kiện trùng lặp (at-least-once) ở phía downstream bằng `ROW_NUMBER()` theo `updated_at` / LSN!',
  },
  {
    id: 'fc-25',
    category: 'Spark & Kafka',
    question: 'At-Most-Once, At-Least-Once và Exactly-Once Delivery trong Streaming (Kafka)?',
    answer:
      '• At-Most-Once: Commit offset TRƯỚC khi xử lý -> không bao giờ trùng nhưng có thể mất dữ liệu nếu consumer crash.\n• At-Least-Once (phổ biến nhất): Xử lý xong mới commit offset -> không mất dữ liệu nhưng có thể bị trùng nếu crash trước khi commit -> cần downstream Idempotent/Deduplicate.\n• Exactly-Once (EOS): Kết hợp Idempotent Producer + Kafka Transactions (hoặc ghi transactional vào Delta Lake/Iceberg) — đảm bảo mỗi bản ghi tác động đúng 1 lần nhưng tốn overhead hơn.',
    followUpTip: 'Thực tế 90% hệ thống dùng At-Least-Once + Idempotent Sink (UPSERT/MERGE) vì đơn giản và tin cậy nhất.',
  },
  {
    id: 'fc-26',
    category: 'Airflow & dbt',
    question: 'Phân biệt Airflow Backfill và Catchup? logical_date (execution_date) là gì?',
    answer:
      '• logical_date: Mốc bắt đầu của khoảng dữ liệu (data interval) mà DAG run đang xử lý (KHÔNG phải thời điểm thực tế task chạy — một DAG chạy hằng ngày lúc 00:00 ngày 02/05 có logical_date là 01/05!).\n• catchup=True: Airflow tự động chạy bù tất cả các DAG run bị thiếu từ `start_date` đến hiện tại (nên đặt `catchup=False` khi mới deploy để tránh bão task!).\n• Backfill: Lệnh chạy lại có chủ đích một dải ngày lịch sử cụ thể (vd: khi sửa bug logic transform tháng trước).',
    followUpTip: 'Luôn dùng biến `{{ ds }}` (logical_date) thay vì `datetime.now()` trong code ETL để pipeline có thể backfill sạch sẽ!',
  },
  {
    id: 'fc-27',
    category: 'Airflow & dbt',
    question: 'Data Quality Checks quan trọng nhất cần kiểm tra trong mỗi Data Pipeline?',
    answer:
      '5 trụ cột Data Quality:\n1) Completeness: Không bị NULL ở khóa chính/cột bắt buộc, số dòng không tụt bất thường (row count anomaly).\n2) Uniqueness: Không trùng khóa chính / business key.\n3) Freshness: Dữ liệu mới nhất không bị trễ quá SLA (vd: trễ quá 2 tiếng cảnh báo Slack).\n4) Validity / Schema: Đúng kiểu dữ liệu, giá trị nằm trong miền hợp lệ (`amount >= 0`, `status IN (...)`).\n5) Referential Integrity: Khóa ngoại bảng Fact khớp với bảng Dimension.',
    followUpTip: 'Công cụ phổ biến: `dbt tests` (not_null, unique, relationships, accepted_values), Great Expectations, Soda.',
  },
  {
    id: 'fc-28',
    category: 'Storage & Cloud',
    question: 'Small Files Problem trong Data Lake (S3/GCS/HDFS) là gì và cách khắc phục?',
    answer:
      'Xảy ra khi pipeline (đặc biệt là streaming) ghi ra hàng triệu file Parquet siêu nhỏ (vài KB–vài MB). Hệ quả: tốn chi phí API LIST/GET, chậm mở file và tràn bộ nhớ Metadata của Spark/Trino/Hive.\n• Cách khắc phục: Dùng `coalesce()` / `repartition()` trước khi ghi, thiết lập batch/micro-batch lớn hơn, hoặc chạy định kỳ Compaction (`OPTIMIZE` trong Delta Lake / `rewrite_data_files` trong Apache Iceberg) để gộp thành file chuẩn 128MB–512MB.',
    followUpTip: 'Kích thước tối ưu cho 1 file Parquet trên S3/GCS thường nằm trong khoảng 128MB – 512MB.',
  },
  {
    id: 'fc-29',
    category: 'Storage & Cloud',
    question: 'Parquet Row Group, Column Chunk và Predicate Pushdown hoạt động ra sao?',
    answer:
      'File Parquet chia ngang thành các **Row Groups** (mỗi nhóm ~128MB), bên trong mỗi Row Group chia dọc thành từng **Column Chunk** và lưu sẵn **Footer Metadata** chứa giá trị `min` và `max` của từng cột trong mỗi Row Group.\n• **Predicate Pushdown:** Khi chạy `WHERE order_date = \'2026-05-01\'`, engine chỉ cần đọc Footer; nếu Row Group nào có `max < \'2026-05-01\'`, engine BỎ QUA hoàn toàn Row Group đó mà không cần đọc từ đĩa!',
    followUpTip: 'Sắp xếp dữ liệu theo cột hay lọc (ORDER BY trước khi ghi Parquet) giúp min/max của từng Row Group tách biệt rõ -> tăng tốc Predicate Pushdown gấp nhiều lần!',
  },
  {
    id: 'fc-30',
    category: 'Storage & Cloud',
    question: 'Open Table Format (Apache Iceberg / Delta Lake) giải quyết hạn chế gì của Data Lake truyền thống?',
    answer:
      'Data Lake truyền thống (chỉ lưu file Parquet trần trên S3/GCS) không có giao dịch ACID: nếu job Spark crash giữa chừng khi đang ghi sẽ để lại dữ liệu rác (partial write), và không hỗ trợ UPDATE/DELETE từng dòng (cho SCD Type 2 hoặc GDPR).\n• Iceberg / Delta Lake bổ sung tầng **Transaction Log / Metadata Manifest** ngay trên Object Storage, mang lại: ACID Transactions, MERGE/UPSERT/DELETE, Schema Evolution, Partition Evolution và Time Travel (truy vấn dữ liệu tại snapshot quá khứ).',
    followUpTip: 'Đây là lý do kiến trúc Lakehouse trở thành tiêu chuẩn mặc định của Data Engineering 2025–2026.',
  },
];

export const EXTRA_DEEP_QUIZZES: Array<TopicQuizQuestion & { topicTitle: string; moduleOrder: number }> = [
  {
    id: 'q-deep-1',
    topicTitle: 'SQL Nâng cao & Bẫy NULL',
    moduleOrder: 1,
    question: 'Bảng A có id = [1, 2, 3], bảng B có id = [2, NULL]. Câu lệnh `SELECT id FROM A WHERE id NOT IN (SELECT id FROM B)` trả về bao nhiêu dòng?',
    options: ['2 dòng (1 và 3)', '1 dòng (1)', '0 dòng (rỗng hoàn toàn)', 'Báo lỗi cú pháp SQL'],
    correctIndex: 2,
    explanation: 'Do có NULL trong tập NOT IN, phép so sánh `id != NULL` luôn cho UNKNOWN nên toàn bộ điều kiện WHERE bị loại -> trả về 0 dòng! Hãy dùng NOT EXISTS.',
  },
  {
    id: 'q-deep-2',
    topicTitle: 'SQL Execution Plan & Index',
    moduleOrder: 1,
    question: 'Bảng `orders` có Composite B-Tree Index trên `(customer_id, created_at)`. Truy vấn nào dưới đây TẬN DỤNG KÉM NHẤT index này theo quy tắc Leftmost Prefix?',
    options: [
      'WHERE customer_id = 42',
      'WHERE customer_id = 42 AND created_at >= \'2026-01-01\'',
      'WHERE created_at >= \'2026-01-01\'',
      'WHERE customer_id = 42 ORDER BY created_at DESC',
    ],
    correctIndex: 2,
    explanation: 'Composite index (customer_id, created_at) được sắp theo customer_id trước. Lọc chỉ theo cột thứ 2 (created_at) không dùng được Leftmost Prefix của B-Tree.',
  },
  {
    id: 'q-deep-3',
    topicTitle: 'SQL Window Functions',
    moduleOrder: 1,
    question: 'Trong PostgreSQL / SQLite, câu lệnh nào để tính tổng doanh thu 7 dòng gần nhất (bao gồm dòng hiện tại) theo thứ tự ngày?',
    options: [
      'SUM(rev) OVER (ORDER BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)',
      'SUM(rev) OVER (ORDER BY dt ROWS BETWEEN 7 PRECEDING AND CURRENT ROW)',
      'SUM(rev) OVER (PARTITION BY dt LIMIT 7)',
      'SUM(rev) OVER (GROUP BY dt ROWS 7)',
    ],
    correctIndex: 0,
    explanation: '6 dòng trước + 1 dòng hiện tại (CURRENT ROW) = đúng 7 dòng!',
  },
  {
    id: 'q-deep-4',
    topicTitle: 'Python ETL & Memory Safety',
    moduleOrder: 2,
    question: 'Bạn cần đọc và lọc một file JSONL dung lượng 15GB trên server có 4GB RAM bằng Python. Cách tiếp cận nào an toàn nhất?',
    options: [
      'Dùng json.load(open(file)) để đọc 1 lần cho nhanh',
      'Đọc bằng pandas.read_json(file) không truyền tham số',
      'Dùng Generator duyệt từng dòng (hoặc chunksize / Polars scan_ndjson streaming) và ghi dần ra file Parquet theo lô',
      'Tăng biến môi trường PYTHONHASHSEED',
    ],
    correctIndex: 2,
    explanation: 'Generator / streaming / chunking xử lý dữ liệu theo từng phần nhỏ với bộ nhớ O(1) hoặc O(chunk_size), tránh OOM killer.',
  },
  {
    id: 'q-deep-5',
    topicTitle: 'Data Modeling (Kimball)',
    moduleOrder: 3,
    question: 'Bảng lưu số dư ví điện tử của từng người dùng chốt vào 23:59:59 mỗi ngày thuộc loại bảng Fact nào?',
    options: [
      'Transaction Fact Table',
      'Periodic Snapshot Fact Table',
      'Accumulating Snapshot Fact Table',
      'Factless Fact Table',
    ],
    correctIndex: 1,
    explanation: 'Periodic Snapshot Fact ghi lại trạng thái đo lường (như số dư, tồn kho) theo chu kỳ cố định (hằng ngày/hằng tháng). Chú ý: số dư là semi-additive (không thể SUM qua các ngày, chỉ SUM qua các user trong cùng 1 ngày!).',
  },
  {
    id: 'q-deep-6',
    topicTitle: 'Data Modeling & Semi-Additive Fact',
    moduleOrder: 3,
    question: 'Trong bảng `fact_daily_inventory(date_key, store_sk, product_sk, stock_qty)`, thước đo `stock_qty` (số lượng tồn kho) có tính chất cộng gộp nào?',
    options: [
      'Additive — cộng được theo mọi chiều kể cả thời gian',
      'Semi-Additive — cộng được theo store và product, nhưng KHÔNG được SUM cộng dồn qua nhiều ngày liên tiếp',
      'Non-Additive — không thể dùng bất kỳ phép toán nào',
      'Chỉ dùng được hàm COUNT',
    ],
    correctIndex: 1,
    explanation: 'Tồn kho ngày 1 là 10 cái, ngày 2 là 10 cái -> tồn kho trung bình là 10, KHÔNG phải 20! Đó là đặc trưng kinh điển của Semi-Additive Fact.',
  },
  {
    id: 'q-deep-7',
    topicTitle: 'Apache Airflow Production',
    moduleOrder: 4,
    question: 'Tại sao trong Airflow DAG xử lý dữ liệu hằng ngày, ta nên dùng `{{ ds }}` (logical_date) thay vì `datetime.today()` trong Python?',
    options: [
      'Vì Python không có thư viện datetime',
      'Để có thể chạy Backfill hoặc Retry các ngày trong quá khứ một cách chính xác và Idempotent',
      'Vì {{ ds }} giúp DAG chạy nhanh hơn gấp 10 lần',
      'Vì datetime.today() chỉ chạy trên Windows',
    ],
    correctIndex: 1,
    explanation: 'Nếu dùng `datetime.today()`, khi bạn backfill ngày 2026-04-01 vào hôm nay, code lại lấy nhầm dữ liệu của ngày hôm nay thay vì 2026-04-01!',
  },
  {
    id: 'q-deep-8',
    topicTitle: 'Apache Spark Optimization',
    moduleOrder: 4,
    question: 'Bạn muốn giảm số lượng partition của một Spark DataFrame từ 200 xuống 10 trước khi ghi file Parquet ra S3 để tránh Small Files, ưu tiên KHÔNG gây Full Shuffle. Dùng hàm nào?',
    options: ['repartition(10)', 'coalesce(10)', 'broadcast(10)', 'collect(10)'],
    correctIndex: 1,
    explanation: 'coalesce(10) gộp các partition cục bộ mà không gây Full Shuffle như repartition(10).',
  },
  {
    id: 'q-deep-9',
    topicTitle: 'Apache Kafka Architecture',
    moduleOrder: 4,
    question: 'Một Kafka Topic có 4 Partitions. Nếu một Consumer Group có 6 Consumer instances cùng đăng ký đọc Topic này, điều gì xảy ra?',
    options: [
      'Kafka tự động tăng lên 6 Partitions',
      '4 Consumer mỗi cái đọc 1 Partition, 2 Consumer còn lại ở trạng thái nhàn rỗi (idle)',
      '6 Consumer cùng đọc song song 1 Partition để tăng tốc',
      'Kafka báo lỗi và dừng Consumer Group',
    ],
    correctIndex: 1,
    explanation: 'Trong một Consumer Group, mỗi Partition chỉ được gán cho tối đa 1 Consumer để bảo toàn thứ tự message.',
  },
  {
    id: 'q-deep-10',
    topicTitle: 'dbt & Late-Arriving Data',
    moduleOrder: 4,
    question: 'Với dbt Incremental Model lọc `WHERE updated_at > (SELECT MAX(updated_at) FROM {{ this }})`, nếu có bản ghi từ 2 hôm trước mới đồng bộ trễ về (late-arriving data), điều gì sẽ xảy ra và cách phòng tránh?',
    options: [
      'dbt tự động phát hiện và nạp lại toàn bộ bảng',
      'Bản ghi trễ có thể bị bỏ sót; cách phòng tránh là dùng lookback window (vd: lùi lại 3 ngày trước MAX) kết hợp `unique_key` (MERGE)',
      'Chuyển model sang materialization = ephemeral',
      'Xóa toàn bộ database mỗi đêm',
    ],
    correctIndex: 1,
    explanation: 'Lookback window (ví dụ `- INTERVAL 3 DAY`) kết hợp `unique_key` giúp bắt trọn dữ liệu đến muộn mà vẫn không tạo bản ghi trùng lặp!',
  },
  {
    id: 'q-deep-11',
    topicTitle: 'Data Lakehouse & Storage',
    moduleOrder: 5,
    question: 'File Parquet hỗ trợ bỏ qua hoàn toàn các Row Group không khớp điều kiện `WHERE amount > 1000` nhờ cơ chế nào?',
    options: [
      'Predicate Pushdown dựa trên thống kê min/max trong Footer Metadata',
      'Tự động tạo B-Tree Index ở bộ nhớ RAM trình duyệt',
      'Nén file bằng định dạng ZIP',
      'Chuyển toàn bộ file sang JSON trước khi đọc',
    ],
    correctIndex: 0,
    explanation: 'Parquet lưu min/max của từng cột cho mỗi Row Group trong Footer, giúp query engine bỏ qua Row Group nằm ngoài miền lọc.',
  },
  {
    id: 'q-deep-12',
    topicTitle: 'VN Production Incident Debugging',
    moduleOrder: 5,
    question: 'Ở Việt Nam (UTC+7), database app lưu `created_at` theo UTC, nhưng team Business xem báo cáo doanh thu ngày theo giờ Việt Nam. Nếu DE dùng `DATE(created_at)` trực tiếp không convert timezone thì sai lệch nào xảy ra?',
    options: [
      'Không có sai lệch gì',
      'Các giao dịch từ 00:00 đến 06:59 sáng giờ VN bị tính nhầm sang ngày hôm trước (lệch 7 tiếng!)',
      'Toàn bộ doanh thu bị nhân đôi',
      'Câu lệnh SQL sẽ báo lỗi syntax',
    ],
    correctIndex: 1,
    explanation: '01:00 sáng ngày 02/05 giờ VN chính là 18:00 ngày 01/05 giờ UTC. Phải luôn convert sang `Asia/Ho_Chi_Minh` (UTC+7) trước khi cắt ngày cho báo cáo VN!',
  },
];

export const DE_CASE_STUDIES: DECaseStudy[] = [
  {
    id: 'cs-ewallet-dwh',
    title: 'Case 1: Thiết kế Data Warehouse (Star Schema) cho Ví điện tử tại Việt Nam',
    companyStyle: 'Fintech / E-Wallet (MoMo, ZaloPay)',
    category: 'Data Modeling',
    difficulty: 'Intern / Fresher',
    scenario:
      'Một ứng dụng ví điện tử có 10 triệu người dùng với các chức năng: Nạp tiền, Chuyển tiền P2P, Thanh toán hóa đơn/QR, Hoàn tiền (Cashback). Ban giám đốc cần báo cáo hằng ngày: (1) Tổng GMV & số giao dịch theo dịch vụ/tỉnh thành, (2) Tỷ lệ giao dịch lỗi, (3) Tổng số dư ví toàn hệ thống cuối mỗi ngày, (4) Theo dõi khách hàng thăng hạng thành viên (Bạc -> Vàng -> Kim Cương) theo lịch sử.',
    requirements: [
      'Xác định Grain (độ chi tiết dòng), các bảng Fact & Dimension chính theo mô hình Kimball.',
      'Giải thích cách xử lý số dư ví cuối ngày (Semi-Additive Fact) và lịch sử hạng thành viên (SCD Type 2).',
      'Đề xuất chiến lược Partitioning & Clustering để query báo cáo 12 tháng chạy dưới 3 giây.',
    ],
    structuredAnswer: [
      '1. Tách thành 2 bảng Fact đúng chuẩn Kimball:\n   • `fact_transactions` (Transaction Fact — Grain: 1 dòng = 1 giao dịch): `txn_sk, txn_id, date_key, time_key, user_sk, merchant_sk, service_sk, status_key, amount_vnd, fee_vnd, cashback_vnd, created_at_ict`.\n   • `fact_daily_wallet_balance` (Periodic Snapshot Fact — Grain: 1 dòng = 1 user x 1 ngày chốt 23:59:59 UTC+7): `date_key, user_sk, ending_balance_vnd`. Lưu ý `ending_balance_vnd` là Semi-Additive (cộng theo user, KHÔNG cộng dồn qua nhiều ngày).',
      '2. Các bảng Dimension chính:\n   • `dim_user` (SCD Type 2 với `user_sk, user_id, city, kyc_level, loyalty_tier, effective_from, effective_to, is_current`) để báo cáo lịch sử giữ nguyên hạng thành viên tại thời điểm giao dịch.\n   • `dim_date` (kèm cờ ngày lễ VN/Tết/cuối tuần), `dim_service` (P2P, QR, BillPay), `dim_merchant`.',
      '3. Tối ưu lưu trữ & truy vấn (BigQuery/ClickHouse/Iceberg):\n   • Partition bảng `fact_transactions` theo `DATE(created_at_ict)` (giờ VN UTC+7!) để báo cáo tháng/năm thực hiện Partition Pruning.\n   • Cluster theo `(service_sk, status_key, user_sk)` — các cột lọc & join phổ biến nhất.',
    ],
    followUpQuestions: [
      'Nếu một giao dịch ban đầu PENDING rồi 5 phút sau chuyển thành FAILED hoặc REFUNDED thì cập nhật bảng `fact_transactions` như thế nào?',
      'Làm sao đối soát (Reconciliation) giữa tổng số tiền trong `fact_transactions` và bảng OLTP Core Banking mỗi đêm để đảm bảo không lệch 1 đồng?',
    ],
  },
  {
    id: 'cs-double-revenue',
    title: 'Case 2: Sáng thứ 2 Dashboard Doanh thu tăng gấp đôi bất thường — Quy trình Debug?',
    companyStyle: 'E-Commerce (Shopee, Tiki)',
    category: 'Pipeline Debugging',
    difficulty: 'Intern / Fresher',
    scenario:
      '8h30 sáng thứ 2, team Business nhắn gấp trên Slack: "Doanh thu hôm qua trên Looker/Metabase tăng gấp đôi so với thực tế trên trang Admin!". Pipeline của bạn chạy dạng: Postgres OLTP -> Airflow Extract -> S3 Bronze -> dbt Silver/Gold -> Dashboard.',
    requirements: [
      'Trình bày thứ tự điều tra có hệ thống (Root Cause Analysis) để khoanh vùng lỗi trong 10 phút.',
      'Liệt kê ít nhất 3 nguyên nhân kỹ thuật phổ biến nhất gây nhân đôi số liệu và cách khắc phục tận gốc để không tái diễn.',
    ],
    structuredAnswer: [
      '1. Khoanh vùng theo tầng (Binary Search trên Data Lineage):\n   • So sánh `COUNT(*)` và `COUNT(DISTINCT order_id)` ở tầng Gold -> Silver -> Bronze -> OLTP nguồn. Nếu Bronze đã gấp đôi = lỗi Ingestion (Airflow); nếu Bronze đúng mà Silver/Gold gấp đôi = lỗi Transformation (dbt).',
      '2. 3 nguyên nhân kinh điển nhất:\n   • (a) Pipeline không Idempotent: Airflow task bị retry hoặc chạy lại 2 lần cùng ngày mà dùng chế độ `APPEND` thay vì `DELETE-INSERT theo partition` hoặc `MERGE`.\n   • (b) Fan-out Join (Many-to-Many): JOIN `fact_orders` với một bảng Dimension (vd `dim_customer` SCD Type 2) mà quên điều kiện `AND is_current = TRUE` (hoặc join đúng khoảng `effective_from..effective_to`), khiến mỗi đơn hàng nhân lên thành 2-3 dòng!\n   • (c) Trùng khóa do CDC / Kafka bắn lặp mà tầng Silver chưa deduplicate bằng `ROW_NUMBER()`.',
      '3. Phòng ngừa dài hạn:\n   • Bật dbt tests `unique` & `not_null` trên `order_id` ở tầng Silver/Gold (fail pipeline TRƯỚC khi đẩy ra dashboard).\n   • Thiết kế mọi job Load theo chuẩn Idempotent (xóa đúng partition ngày `{{ ds }}` trước khi ghi lại) và thêm bước đối soát tổng tiền tự động với OLTP.',
    ],
    followUpQuestions: [
      'Bạn sẽ xử lý truyền thông (communication) với team Business thế nào trong lúc đang điều tra và sau khi fix xong?',
      'Nếu bảng Fact có 500 triệu dòng, chạy dbt test `unique` trên toàn bộ bảng mỗi ngày có quá tốn tiền BigQuery không? Tối ưu thế nào?',
    ],
  },
  {
    id: 'cs-slow-postgres',
    title: 'Case 3: Tối ưu câu query PostgreSQL chạy mất 4 phút trên bảng 80 triệu dòng',
    companyStyle: 'Banking / Enterprise',
    category: 'SQL Optimization',
    difficulty: 'Fresher / Junior',
    scenario:
      'Một báo cáo cần chạy truy vấn sau trên PostgreSQL (bảng `transactions` có 80 triệu dòng, đã có index trên `created_at` và `customer_id`): \n`SELECT * FROM transactions WHERE TO_CHAR(created_at, \'YYYY-MM\') = \'2026-04\' AND status != \'CANCELLED\' ORDER BY amount DESC LIMIT 100;` — Hiện tại query chạy mất 4 phút và làm CPU DB lên 95%.',
    requirements: [
      'Chỉ ra tất cả các điểm nghẽn (bottlenecks) trong câu query trên.',
      'Viết lại câu query tối ưu và đề xuất chiến lược Index / Partitioning phù hợp.',
    ],
    structuredAnswer: [
      '1. Chẩn đoán bằng `EXPLAIN (ANALYZE, BUFFERS)`:\n   • Hàm `TO_CHAR(created_at, \'YYYY-MM\')` bọc lên cột `created_at` khiến query **non-sargable** -> Postgres KHÔNG dùng được B-Tree Index trên `created_at` và phải quét toàn bộ 80 triệu dòng (`Seq Scan`)!\n   • `SELECT *` kéo toàn bộ các cột thừa (kể cả JSON/TEXT nặng) vào bộ nhớ sort trước khi `LIMIT 100`.\n   • Nếu chạy trực tiếp báo cáo này trên DB OLTP Primary sẽ ảnh hưởng người dùng thật.',
      '2. Viết lại câu query chuẩn Sargable:\n   ```sql\n   SELECT transaction_id, customer_id, amount, created_at\n   FROM transactions\n   WHERE created_at >= \'2026-04-01 00:00:00+07\'\n     AND created_at <  \'2026-05-01 00:00:00+07\'\n     AND status <> \'CANCELLED\'\n   ORDER BY amount DESC\n   LIMIT 100;\n   ```',
      '3. Tối ưu hạ tầng DB:\n   • Dùng **Range Partitioning** theo tháng trên cột `created_at` (Postgres chỉ quét đúng 1 partition tháng 04 thay vì 80 triệu dòng).\n   • Cân nhắc **Partial Index** nếu 95% truy vấn bỏ qua đơn hủy: `CREATE INDEX idx_tx_active_amt ON transactions (amount DESC) WHERE status <> \'CANCELLED\';`.\n   • Chuyển các query báo cáo sang **Read Replica** hoặc đồng bộ sang Data Warehouse (BigQuery/ClickHouse).',
    ],
    followUpQuestions: [
      'Tại sao `status != \'CANCELLED\'` thường ít có ích với B-Tree Index đơn lẻ nếu 98% dòng không bị hủy?',
      'Khi nào PostgreSQL Planner vẫn chủ động chọn `Seq Scan` ngay cả khi cột đã có Index?',
    ],
  },
  {
    id: 'cs-spark-oom',
    title: 'Case 4: Job PySpark hằng đêm bỗng bị OOM & chạy từ 15 phút lên 3 tiếng',
    companyStyle: 'Big Data / Telecom (VNG, Viettel)',
    category: 'Pipeline Debugging',
    difficulty: 'Fresher / Junior',
    scenario:
      'Pipeline PySpark join `fact_events` (500GB/ngày) với `dim_users` (2GB) bình thường chạy 15 phút. Tuần này có chiến dịch Mega Sale 11/11, job chạy tới 99% (199/200 tasks hoàn tất trong 5 phút) rồi 1 task cuối cùng đứng yên 2.5 tiếng và chết với lỗi `ExecutorLostFailure / OutOfMemoryError`.',
    requirements: [
      'Giải thích chính xác hiện tượng "199/200 tasks xong nhanh, 1 task chết OOM" là lỗi gì trong Spark.',
      'Đưa ra các cách xử lý cụ thể trong PySpark (từ nhanh nhất đến triệt để nhất).',
    ],
    structuredAnswer: [
      '1. Chẩn đoán chính xác: Đây là triệu chứng kinh điển của **Data Skew (Lệch phân phối dữ liệu)** trong phép Shuffle Join/GroupBy!\n   • Ví dụ: Trong ngày Mega Sale, lượng lớn traffic khách vãng lai chưa đăng nhập đều có `user_id = NULL` hoặc `user_id = "GUEST"`, khiến 80% dữ liệu bị hash dồn vào ĐÚNG 1 partition và làm nổ RAM của 1 Executor.',
      '2. Cách xử lý theo thứ tự ưu tiên:\n   • **Kiểm tra & tách NULL / Hot Keys:** Tách riêng các dòng `user_id IS NULL` trước khi join (không cần join bảng user!) rồi `unionByName` lại sau.\n   • **Bật Spark 3 AQE (Adaptive Query Execution):** `spark.sql.adaptive.enabled = true` và `spark.sql.adaptive.skewJoin.enabled = true` để Spark tự động chia nhỏ partition bị skew lúc runtime.\n   • **Broadcast Join:** Nếu lọc/chọn ít cột để `dim_users` nhỏ gọn (<100MB), dùng `broadcast(dim_users)` để bỏ hoàn toàn Shuffle.\n   • **Salting (nếu cả 2 bảng đều quá lớn và có 1 hot key thật sự):** Gắn hậu tố ngẫu nhiên `0..N-1` vào hot key của bảng Fact và nhân bản `N` lần hot key tương ứng ở bảng Dimension.',
    ],
    followUpQuestions: [
      'Nhìn trên Spark UI (tab Stages / Tasks), chỉ số nào giúp bạn khẳng định 100% đó là Data Skew?',
      'Sự khác nhau giữa OOM ở **Driver** (vd do gọi `.collect()` hoặc broadcast bảng quá to) và OOM ở **Executor**?',
    ],
  },
  {
    id: 'cs-cdc-lakehouse',
    title: 'Case 5: Thiết kế Pipeline CDC gần thời gian thực từ PostgreSQL lên BigQuery/Iceberg',
    companyStyle: 'Fintech / E-Wallet (MoMo, ZaloPay)',
    category: 'Streaming & Lakehouse',
    difficulty: 'Junior+',
    scenario:
      'Đội sản phẩm cần dữ liệu đơn hàng từ PostgreSQL Production đồng bộ lên Data Warehouse với độ trễ < 5 phút (thay vì batch 1 lần/đêm), bắt được cả các lệnh `UPDATE` và `DELETE`, và tuyệt đối không làm chậm database giao dịch chính.',
    requirements: [
      'Vẽ luồng kiến trúc từ nguồn tới đích (Source -> Capture -> Broker -> Lakehouse/DWH).',
      'Giải thích cách xử lý: (1) Snapshot ban đầu (Initial Load), (2) Thứ tự sự kiện (Ordering), (3) Schema Change trên bảng nguồn.',
    ],
    structuredAnswer: [
      '1. Kiến trúc chuẩn Production:\n   • **PostgreSQL (Logical Replication / WAL)** -> **Debezium Connector (Kafka Connect)** -> **Apache Kafka** (Partition key = `order_id` để bảo đảm thứ tự mọi thay đổi của cùng 1 đơn hàng!) -> **Kafka Connect Sink / Spark Streaming / Flink** -> **Bronze Append-Only Log** -> **Silver MERGE / Upsert Table** (BigQuery / Apache Iceberg).',
      '2. Xử lý 3 bài toán hóc búa:\n   • **Initial Snapshot:** Debezium hỗ trợ chụp snapshot ban đầu (tốt nhất đọc từ Read Replica hoặc dùng incremental snapshot) rồi tự động nối tiếp sang đọc WAL mà không mất dữ liệu.\n   • **Ordering & Dedup:** Vì Partition Key = `order_id`, mọi event của 1 đơn đi vào đúng 1 partition theo đúng thứ tự LSN/timestamp. Tầng Silver thực hiện `MERGE` theo `(lsn DESC, updated_at DESC)` và xử lý soft-delete (`op = \'d\'`).\n   • **Schema Evolution:** Kết hợp **Schema Registry (Avro/Protobuf)** ép quy tắc Backward Compatibility (chỉ cho thêm cột nullable, chặn đổi kiểu/xóa cột đột ngột) và bật Auto Schema Evolution trên Iceberg/BigQuery.',
    ],
    followUpQuestions: [
      'Nếu Debezium bị dừng 2 ngày, Replication Slot trên PostgreSQL có thể gây ra sự cố nghiêm trọng gì? (Gợi ý: đầy ổ cứng vì WAL không được giải phóng!)',
      'Nếu công ty nhỏ chưa có team vận hành Kafka, giải pháp Managed nào ít tốn công vận hành hơn? (vd: GCP Datastream, AWS DMS, Airbyte/Fivetran).',
    ],
  },
  {
    id: 'cs-small-files',
    title: 'Case 6: Chi phí Query S3/Athena tăng vọt & chậm vì hàng triệu file nhỏ (Small Files)',
    companyStyle: 'E-Commerce (Shopee, Tiki)',
    category: 'Streaming & Lakehouse',
    difficulty: 'Fresher / Junior',
    scenario:
      'Một streaming job đọc clickstream từ Kafka và ghi trực tiếp xuống S3 dạng Parquet mỗi 1 phút theo phân vùng `year/month/day/hour/minute`. Sau 3 tháng, bucket có hơn 12 triệu file Parquet kích thước trung bình 150KB. Query Athena/Trino chạy mất 5 phút và hóa đơn S3 GET/LIST tăng gấp 10 lần.',
    requirements: [
      'Giải thích vì sao thiết kế partition và lịch ghi hiện tại tạo ra thảm họa Small Files.',
      'Đề xuất thiết kế lại Partitioning và cơ chế Compaction để giảm thời gian query từ 5 phút xuống < 5 giây.',
    ],
    structuredAnswer: [
      '1. Nguyên nhân gốc rễ:\n   • **Over-partitioning:** Chia phân vùng tới tận `minute` tạo quá nhiều thư mục nhỏ -> metadata khổng lồ và mỗi file chỉ có vài trăm KB.\n   • **Micro-batch quá ngắn:** Ghi trực tiếp 1 phút/lần với nhiều executor song song nhân số file lên gấp bội.',
      '2. Giải pháp thiết kế lại:\n   • **Sửa độ mịn Partition:** Chỉ partition theo `dt=YYYY-MM-DD` (hoặc thêm `hour` nếu dữ liệu > vài trăm GB/ngày), KHÔNG bao giờ partition theo `minute` hay cột cardinality cao như `user_id`.\n   • **Chuyển sang Apache Iceberg / Delta Lake & chạy Compaction:** Ghi micro-batch vào tầng raw/bronze nhưng chạy lịch **Compaction** hằng giờ/hằng ngày (`OPTIMIZE` / `rewrite_data_files`) gộp file nhỏ thành kích thước tối ưu **128MB–256MB** (kết hợp Z-Order/Sort theo `event_type, user_id`).\n   • **Tối ưu ghi từ Spark:** Dùng `coalesce()` hoặc tăng trigger interval trước khi flush xuống S3.',
    ],
    followUpQuestions: [
      'Làm sao chạy Compaction gộp file trên S3 mà KHÔNG làm gián đoạn hoặc gây đọc trùng dữ liệu cho người dùng đang query bảng đó? (Gợi ý: Atomic snapshot swap của Iceberg/Delta!).',
    ],
  },
];
