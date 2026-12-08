export interface ChessLesson {
  id: string;
  section: 'middlegame' | 'endgame';
  title: string;
  englishTag: string;
  difficulty: 'Cơ bản' | 'Trung bình' | 'Nâng cao';
  fen: string;
  practiceSide: 'w' | 'b';
  summary: string;
  keyIdeas: string[];
  checklist: string[];
  demoMoves: Array<{ san: string; note: string }>;
}

export const CHESS_LESSONS: ChessLesson[] = [
  {
    id: 'center-control',
    section: 'middlegame',
    title: 'Kiểm soát Trung tâm & Phối hợp Quân',
    englishTag: 'Center Control',
    difficulty: 'Cơ bản',
    fen: 'r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N1PN2/PP2BPPP/R1BQ1RK1 w - - 0 8',
    practiceSide: 'w',
    summary:
      'Trung tâm (e4, d4, e5, d5) là ngã tư của bàn cờ. Quân đặt ở trung tâm kiểm soát số ô tối đa và chuyển cánh nhanh nhất.',
    keyIdeas: [
      'Căng thẳng trung tâm c4-d4 vs d5-e6: không vội đổi cxd5 khi chưa cần, giữ áp lực tối đa.',
      'Phát triển Xe ra cột mở hoặc cột nửa mở (Rc1, Re1) trước khi tấn công cánh.',
      'Đảm bảo mọi quân nhẹ đều có mục tiêu cụ thể: Mã kiểm soát e5, Tượng ngắm h7 hoặc d5.',
    ],
    checklist: [
      'Tất cả quân nhẹ đã rời hàng ngang ban đầu chưa?',
      'Vua đã nhập thành an toàn chưa?',
      'Có quân nào đang "ngủ quên" ở góc bàn cờ cần cải thiện vị trí không?',
    ],
    demoMoves: [
      { san: 'b3', note: 'Chuẩn bị phát triển Tượng c1 lên b2 để kiểm soát đường chéo dài và ô e5.' },
      { san: 'b6', note: 'Đen làm tương tự để giải phóng Tượng c8.' },
      { san: 'Bb2', note: 'Tượng b2 phối hợp cực mạnh với Mã f3 nhắm thẳng trung tâm e5.' },
      { san: 'Bb7', note: 'Đen hoàn thành phát triển quân nhẹ.' },
      { san: 'Rc1', note: 'Đặt Xe lên cột c — cột quan trọng nhất trong cấu trúc QGD.' },
    ],
  },
  {
    id: 'outpost-knight',
    section: 'middlegame',
    title: 'Khai thác Ô yếu (Outpost) & Mã Trung tâm',
    englishTag: 'Weak Squares & Outpost',
    difficulty: 'Trung bình',
    fen: 'r2q1rk1/pp2bppp/2n1p3/3pP3/3P4/2NB1N2/PP3PPP/R2Q1RK1 w - - 0 12',
    practiceSide: 'w',
    summary:
      'Một ô yếu (Outpost) là ô trên phần sân đối phương không còn tốt đối phương nào có thể đuổi quân ta đi. Mã cắm vào ô yếu mạnh ngang Xe.',
    keyIdeas: [
      'Khi Đen đẩy e6 và d5, các ô tối (đặc biệt là d6 và f6) có thể suy yếu nếu Tượng ô tối biến mất.',
      'Trong cấu trúc xích tốt e5-d4, Trắng kiểm soát mạnh cánh Vua và ô f6/h7.',
      'Tấn công cánh Vua bằng cách đưa quân nhẹ và Hậu sang hỗ trợ (Re1, Qd2, Qf4 hoặc Ng5).',
    ],
    checklist: [
      'Tìm các ô mà tốt đối phương không thể bảo vệ được nữa.',
      'Ưu tiên đổi quân phòng thủ ô yếu đó của đối phương.',
      'Hỗ trợ quân đóng tại outpost bằng tốt để nó trở thành "bạch tuộc" bất khả xâm phạm.',
    ],
    demoMoves: [
      { san: 'Rc1', note: 'Kiểm soát cột nửa mở c trước khi phát động cánh Vua.' },
      { san: 'Rc8', note: 'Đen tranh chấp cột c.' },
      { san: 'Bb1', note: 'Lùi Tượng dọn đường cho Qd3 tạo pin tấn công h7!' },
      { san: 'Na5', note: 'Đen tìm cách đưa Mã vào ô yếu c4 của Trắng.' },
      { san: 'Qd3', note: 'Đe dọa trực tiếp Qxh7# và buộc Đen làm yếu cấu trúc g6.' },
    ],
  },
  {
    id: 'open-files-rook',
    section: 'middlegame',
    title: 'Chiếm Cột Mở & Xâm nhập Hàng 7',
    englishTag: 'Open Files & 7th Rank',
    difficulty: 'Trung bình',
    fen: '2r2rk1/pp3ppp/4p3/3p4/3P4/4P3/PP3PPP/2R2RK1 w - - 0 18',
    practiceSide: 'w',
    summary:
      'Xe chỉ phát huy tối đa sức mạnh trên cột mở (không có tốt của cả hai bên). Mục tiêu tối thượng là nhân đôi Xe (Doubling Rooks) và xâm nhập hàng ngang số 7.',
    keyIdeas: [
      'Không tự tiện đổi hết Xe nếu đối phương sẽ là người chiếm cột mở còn lại.',
      'Xây dựng "khẩu pháo" bằng cách chồng 2 Xe trên cột c (Rc3 -> Rfc1).',
      'Khi Xe xuống được hàng 7 (c7), nó trói buộc Vua và ăn hàng loạt tốt chưa di chuyển.',
    ],
    checklist: [
      'Cột nào đang mở hoàn toàn trên bàn cờ?',
      'Có điểm xâm nhập (c6, c7, c8) nào được bảo vệ không?',
      'Vua đã tạo ô thoát khí (h3/g3) để tránh chiếu hết hàng cuối chưa?',
    ],
    demoMoves: [
      { san: 'Rxc8', note: 'Đổi cặp Xe thứ nhất — nhưng hãy xem ai chiếm lại cột c!' },
      { san: 'Rxc8', note: 'Đen chiếm lại cột c tạm thời.' },
      { san: 'g3', note: 'Tạo ô thoát cho Vua trước khi tranh chấp lại cột c.' },
      { san: 'Kf8', note: 'Đen đưa Vua về trung tâm cho tàn cuộc.' },
      { san: 'Kg2', note: 'Vua Trắng cũng nhanh chóng kích hoạt về trung tâm.' },
    ],
  },
  {
    id: 'tactical-patterns',
    section: 'middlegame',
    title: 'Đòn Chiến thuật: Pin, Fork, Skewer & Discovered Attack',
    englishTag: 'Tactical Motifs',
    difficulty: 'Cơ bản',
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 5',
    practiceSide: 'w',
    summary:
      'Mọi chiến thuật trong cờ vua đều bắt nguồn từ quân không được bảo vệ (Loose Pieces), Vua thiếu an toàn hoặc 2 quân đứng cùng một đường thẳng/chéo.',
    keyIdeas: [
      'Pin (Ghim): Tượng/Xe ghim quân nhẹ trước Vua hoặc Hậu khiến nó không thể di chuyển.',
      'Fork (Chĩa đôi): Mã hoặc tốt tấn công 2 mục tiêu lớn cùng lúc (ví dụ Mã nhảy d5/c7).',
      'Skewer (Xiên): Tấn công quân lớn hơn ở trước (Vua/Hậu) để ăn quân phía sau khi nó chạy.',
      'Checks, Captures, Attacks (CCA): Luôn kiểm tra 3 loại nước cưỡng bức này ở mỗi lượt!',
    ],
    checklist: [
      'Kiểm tra mọi nước Chiếu (Checks) trước tiên.',
      'Kiểm tra mọi nước Ăn quân (Captures) và đổi quân có lợi.',
      'Tìm quân đối phương đang không có quân bảo vệ (Hanging/Undefended pieces).',
    ],
    demoMoves: [
      { san: 'd3', note: 'Mở đường cho Tượng c1 ghim Mã f6 tại g5.' },
      { san: 'd6', note: 'Đen mở đường cho Tượng c8.' },
      { san: 'Bg5', note: 'Đòn Pin cổ điển! Mã f6 bị ghim trước Hậu d8.' },
      { san: 'h6', note: 'Đen hỏi thăm Tượng.' },
      { san: 'Bxf6', note: 'Nếu Đen ăn lại bằng Hậu, Trắng có nước Nd5 chĩa vào Hậu và c7!' },
    ],
  },
  {
    id: 'endgame-opposition',
    section: 'endgame',
    title: 'Tàn cuộc Vua & Tốt: Đối Vua (Opposition) & Ô Chìa Khóa',
    englishTag: 'King & Pawn Opposition',
    difficulty: 'Cơ bản',
    fen: '4k3/8/8/4P3/4K3/8/8/8 w - - 0 1',
    practiceSide: 'w',
    summary:
      'Nguyên tắc vàng của tàn cuộc Vua + 1 Tốt chống Vua: Vua phải đi TRƯỚC Tốt để chiếm các Ô Chìa Khóa (Key Squares) và giành thế Đối Vua (Opposition).',
    keyIdeas: [
      'Đừng đẩy tốt e6 quá sớm! Nếu tốt đi trước Vua, Đen dễ dàng ép hòa Pat (Stalemate).',
      'Đưa Vua Trắng lên d5 hoặc f5 (hàng ngang 6) rồi đẩy tốt từ từ sau lưng Vua.',
      'Khi hai Vua đứng cách nhau 1 ô (ví dụ e5 vs e7), bên KHÔNG phải đi đang giữ Đối Vua.',
    ],
    checklist: [
      'Vua của bạn đã đứng ở hàng ngang phía trước tốt chưa?',
      'Nếu là tốt cột a hoặc h (tốt biên), Vua đối phương đứng trước là hòa.',
      'Tính kỹ xem khi tốt lên hàng 7 có chiếu Vua đối phương không (chiếu = hòa, không chiếu = thắng).',
    ],
    demoMoves: [
      { san: 'Kd5', note: 'Đưa Vua tiến lên phía trước tốt! Tuyệt đối không đẩy e6 vội.' },
      { san: 'Kd7', note: 'Đen cố gắng cản mặt Vua Trắng.' },
      { san: 'e6+', note: 'Đẩy tốt kèm chiếu khi Vua đã chiếm hàng 5.' },
      { san: 'Ke7', note: 'Đen lùi về ô phong cấp.' },
      { san: 'Ke5', note: 'Trắng giành thế Đối Vua trực tiếp! Bất kể Đen đi đâu, Vua Trắng sẽ tiến vào d6/f6.' },
    ],
  },
  {
    id: 'endgame-lucena',
    section: 'endgame',
    title: 'Tàn cuộc Xe: Thế Lucena (Xây Cầu — Building a Bridge)',
    englishTag: 'Lucena Position',
    difficulty: 'Nâng cao',
    fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
    practiceSide: 'w',
    summary:
      'Thế thắng quan trọng nhất trong mọi tàn cuộc Xe! Tốt Trắng đã tới hàng 7, Vua Trắng đứng trước tốt, nhưng Vua Đen đang kẹp sát và Xe Đen sẵn sàng chiếu liên tục.',
    keyIdeas: [
      'Bước 1: Chiếu đẩy Vua Đen ra xa 1 cột (Rc4 không, ở đây chơi Rd1+ hoặc Rc2 -> thực chất cần đẩy Vua Đen rời cột d bằng Rd1+ hoặc đưa Xe lên hàng 4!).',
      'Bước 2: Đưa Xe Trắng lên hàng ngang số 4 (c4/d4) — đây gọi là "Xây cầu" (Building a Bridge).',
      'Bước 3: Vua Trắng bước ra (Ka7 -> Ka6 -> Kb5), khi Xe Đen chiếu từ phía sau, Xe Trắng chắn ngang cầu để phong Hậu!',
    ],
    checklist: [
      'Luôn giữ Vua Đen bị cắt ít nhất 1 cột khỏi tốt (Cut off the King).',
      'Nhớ con số thần kỳ: Xe lên hàng ngang thứ 4 (tính từ phía bạn) để chuẩn bị chắn chiếu.',
      'Tránh để Vua bị kẹt mãi ở ô phong cấp mà không có đường thoát.',
    ],
    demoMoves: [
      { san: 'Rd1+', note: 'Bước 1: Đẩy Vua Đen sang cột e, cắt rời hoàn toàn khỏi tốt b7!' },
      { san: 'Ke7', note: 'Vua Đen buộc phải lùi ra xa.' },
      { san: 'Rd4', note: 'Bước 2: XÂY CẦU! Đặt Xe ở hàng ngang số 4 để chắn các nước chiếu sau này.' },
      { san: 'Rb2', note: 'Đen chờ đợi hoặc chuẩn bị chiếu từ phía sau.' },
      { san: 'Kc7', note: 'Vua Trắng thoát khỏi ô b8 — nếu Đen chiếu Rc2+, Trắng lên Kb6 rồi Rc4 chắn lại!' },
    ],
  },
  {
    id: 'endgame-philidor',
    section: 'endgame',
    title: 'Tàn cuộc Xe: Thế Philidor (Phòng thủ Hàng 6)',
    englishTag: 'Philidor Defense',
    difficulty: 'Trung bình',
    fen: '4k3/8/4P3/4K3/8/r7/8/4R3 b - - 0 1',
    practiceSide: 'b',
    summary:
      'Kỹ thuật thủ hòa kinh điển khi bạn kém 1 tốt trong tàn cuộc Xe. Nắm vững Philidor sẽ giúp bạn cứu hòa hàng chục phần trăm ván thua!',
    keyIdeas: [
      'Bước 1: Giữ Xe phòng thủ ở hàng ngang thứ 3 (hàng 6 của Trắng — ô a6/b6) để CẤM Vua Trắng tiến lên hàng 6.',
      'Bước 2: Chờ đợi kiên nhẫn cho đến khi Trắng buộc phải đẩy tốt lên e6.',
      'Bước 3: Ngay khi tốt Trắng lên e6 (lấp mất chỗ trốn của Vua Trắng), đưa Xe xuống hàng cuối (Ra1!) và chiếu liên tục từ phía sau!',
    ],
    checklist: [
      'Vua phòng thủ luôn đứng trực diện trước tốt đối phương.',
      'Xe ban đầu giữ hàng ngang số 3 (hàng 6 của đối phương) trước khi tốt đẩy lên.',
      'Ngay khi tốt tiến lên hàng 6, lập tức rút Xe về hàng 1 chiếu sau lưng (vĩnh viễn hòa!).',
    ],
    demoMoves: [
      { san: 'Ra1', note: 'Tốt Trắng đã lên e6! Đen lập tức rút Xe xuống hàng 1 để chiếu sau lưng.' },
      { san: 'Rxa1', note: 'Nếu Trắng đổi Xe, tàn cuộc Vua-Tốt với Vua Đen ở e7 là hòa tuyệt đối.' },
      { san: 'Ke7', note: 'Hoặc nếu Trắng không đổi (ví dụ Kd6), Đen chiếu Ra6+ liên tục buộc hòa!' },
    ],
  },
  {
    id: 'endgame-queen-mate',
    section: 'endgame',
    title: 'Chiếu hết Cơ bản: Vua + Hậu chống Vua',
    englishTag: 'Basic Checkmate (K+Q vs K)',
    difficulty: 'Cơ bản',
    fen: '8/8/8/4k3/8/8/3Q4/4K3 w - - 0 1',
    practiceSide: 'w',
    summary:
      'Kỹ thuật "Bước nhảy của Mã" (Knight\'s Move Opposition): Đặt Hậu cách Vua đối phương đúng 1 nước Mã để dồn Vua vào cạnh bàn cờ mà KHÔNG bao giờ gây hòa Pat (Stalemate).',
    keyIdeas: [
      'Đặt Hậu cách Vua Đen 1 nước Mã (ví dụ Vua e5 -> Hậu c4/d3), sau đó "bắt chước" từng bước chạy của Vua Đen.',
      'Khi Vua Đen bị ép sát mép bàn cờ (hàng 8 hoặc cột a/h), DỪNG di chuyển Hậu (để ít nhất 2 ô cho Vua Đen chạy qua lại tránh Pat!).',
      'Đưa Vua Trắng tiến sát mặt Vua Đen và tung đòn chiếu hết bằng Hậu.',
    ],
    checklist: [
      'Tuyệt đối cẩn thận nước Pat khi Vua Đen chỉ còn 1 ô ở góc (a8/h8).',
      'Khi Vua Đen đã ở mép, chỉ cần giữ Hậu khóa hàng 7 rồi đưa Vua lên.',
      'Thực hành đánh bại Stockfish trong vòng dưới 12 nước!',
    ],
    demoMoves: [
      { san: 'Qd3', note: 'Bắt đầu thu hẹp hộp không gian của Vua Đen.' },
      { san: 'Kf4', note: 'Vua Đen cố bám trụ trung tâm.' },
      { san: 'Qe2', note: 'Đặt Hậu cách Vua Đen đúng 1 nước Mã (e2 vs f4) để dồn vào mép!' },
      { san: 'Kf5', note: 'Đen lùi lại.' },
      { san: 'Qe3', note: 'Bắt chước đúng hướng di chuyển của Vua Đen, tiếp tục ép sát biên.' },
    ],
  },
];
