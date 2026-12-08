export interface ChessPuzzle {
  id: string;
  title: string;
  theme: 'Mate in 1' | 'Mate in 2' | 'Fork' | 'Back-Rank' | 'Pin & Skewer' | 'Smothered Mate';
  rating: number;
  fen: string;
  /** UCI move sequence: index 0 = player move, index 1 = opponent reply, index 2 = player move, ... */
  solutionUci: string[];
  hint: string;
  explanation: string;
}

export const CHESS_PUZZLES: ChessPuzzle[] = [
  {
    id: 'pz-backrank-1',
    title: 'Chiếu hết Hàng cuối Cổ điển',
    theme: 'Back-Rank',
    rating: 850,
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    solutionUci: ['d1d8'],
    hint: 'Vua Đen đang bị chính 3 tốt f7-g7-h7 nhốt kín ở hàng ngang số 8.',
    explanation: 'Rd8# là đòn Back-Rank Mate kinh điển vì Vua Đen không có ô thoát khí (luft).',
  },
  {
    id: 'pz-queen-mate-1',
    title: 'Chiếu hết Hàng 8 bằng Hậu',
    theme: 'Mate in 1',
    rating: 800,
    fen: '6k1/5ppp/6q1/8/8/5N2/5PPP/4Q1K1 w - - 0 1',
    solutionUci: ['e1e8'],
    hint: 'Hàng ngang số 8 của Đen hoàn toàn không có quân nào phòng thủ.',
    explanation: 'Qe8# chiếu hết ngay lập tức vì Hậu khóa chặt cả hàng 8.',
  },
  {
    id: 'pz-smothered-1',
    title: 'Chiếu hết Ngạt (Smothered Mate)',
    theme: 'Smothered Mate',
    rating: 1150,
    fen: 'r5rk/6pp/7N/8/8/8/5PPP/6K1 w - - 0 1',
    solutionUci: ['h6f7'],
    hint: 'Vua Đen bị kẹt cứng giữa Xe g8 và hai tốt g7-h7.',
    explanation: 'Nf7# chiếu hết ngạt! Không quân Đen nào ăn được Mã và Vua Đen hết đường chạy.',
  },
  {
    id: 'pz-fork-royal',
    title: 'Đòn Chĩa Đôi Hoàng Gia (Royal Fork)',
    theme: 'Fork',
    rating: 1050,
    fen: 'r3k3/ppp2ppp/8/8/8/2N5/PPP2PPP/R3K2R w KQq - 0 1',
    solutionUci: ['c3b5'],
    hint: 'Nhắm tới ô c7 — nơi Mã có thể chiếu Vua và tấn công Xe a8 cùng lúc!',
    explanation: 'Nb5 đe dọa Nxc7+ chĩa đôi Vua và Xe a8 (tuyệt chiêu khai thác ô yếu c7).',
  },
  {
    id: 'pz-fork-queen',
    title: 'Chĩa Đôi Vua & Hậu bằng Mã',
    theme: 'Fork',
    rating: 1100,
    fen: '4k3/ppp2ppp/8/2q5/8/4N3/PPP2PPP/4R1K1 w - - 0 1',
    solutionUci: ['e3d5'],
    hint: 'Tìm nước chiếu mở (Discovered Check) từ Xe e1 đồng thời tấn công Hậu c5!',
    explanation: 'Nd5+! Vừa mở đường cho Xe e1 chiếu Vua Đen, vừa dùng Mã tấn công Hậu c5 — Đen chắc chắn mất Hậu.',
  },
  {
    id: 'pz-backrank-decoy',
    title: 'Hy sinh Hậu Chiếu hết Hàng cuối (Mate in 2)',
    theme: 'Back-Rank',
    rating: 1300,
    fen: '3r2k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1',
    solutionUci: ['e2e8', 'd8e8', 'e1e8'],
    hint: 'Dùng Hậu hy sinh xuống e8 để kéo Xe Đen vào bẫy hàng ngang số 8.',
    explanation: '1.Qe8+! Rxe8 (bắt buộc) 2.Rxe8# — đòn hy sinh đánh lạc hướng kinh điển.',
  },
  {
    id: 'pz-opera-mate',
    title: 'Ván cờ Nhà hát Opera của Paul Morphy (Mate in 2)',
    theme: 'Mate in 2',
    rating: 1450,
    fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16',
    solutionUci: ['b3b8', 'd7b8', 'd1d8'],
    hint: 'Hy sinh Hậu ở b8 để kéo Mã d7 rời khỏi ô kiểm soát d8!',
    explanation: '1.Qb8+!! Nxb8 (duy nhất) 2.Rd8# — kiệt tác bất hủ của Paul Morphy (Paris, 1858).',
  },
  {
    id: 'pz-pin-win-queen',
    title: 'Ghim Tuyệt Đối Bắt Hậu trên Cột e',
    theme: 'Pin & Skewer',
    rating: 1000,
    fen: '4k3/ppp2ppp/8/4q3/8/8/PPP2PPP/4R1K1 w - - 0 1',
    solutionUci: ['e1e5'],
    hint: 'Hậu Đen và Vua Đen đang đứng thẳng hàng trên cột e!',
    explanation: 'Rxe5+ ăn thẳng Hậu Đen kèm chiếu Vua — bài học cảnh giác khi đặt Hậu cùng cột Vua.',
  },
  {
    id: 'pz-skewer-bishop',
    title: 'Đòn Xiên Đường chéo (Bishop Skewer)',
    theme: 'Pin & Skewer',
    rating: 1200,
    fen: '6r1/8/4k3/8/8/8/2B5/5K2 w - - 0 1',
    solutionUci: ['c2b3', 'e6e7', 'b3g8'],
    hint: 'Vua Đen ở e6 và Xe Đen ở g8 cùng nằm trên đường chéo a2-g8!',
    explanation: '1.Bb3+! xiên thẳng Vua e6 và Xe g8; Vua buộc chạy và 2.Bxg8 ăn sạch Xe Đen.',
  },
  {
    id: 'pz-arabian-mate',
    title: 'Chiếu hết Ả Rập (Arabian Mate in 1)',
    theme: 'Mate in 1',
    rating: 950,
    fen: '7k/4R2p/5N2/8/8/8/8/6K1 w - - 0 1',
    solutionUci: ['e7h7'],
    hint: 'Mã f6 đã khóa chặt ô h7 và g8, chỉ cần Xe kết liễu!',
    explanation: 'Rxh7# là đòn Arabian Mate — sự phối hợp hoàn hảo giữa Xe và Mã ở góc bàn cờ.',
  },
];
