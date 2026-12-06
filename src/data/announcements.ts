/**
 * Thông báo gửi tới người dùng Band 9: tuyển cộng tác viên, cập nhật lớn.
 *
 * Danh sách chỉ hiện tiêu đề và một dòng tóm tắt. Nội dung đầy đủ nằm ở trang chi tiết
 * `app/thong-bao/[id].tsx`. Kênh nhận hồ sơ KHÔNG ghi cứng ở đây: lấy từ CONTACT, chưa
 * khai kênh nào thì trang chi tiết nói rõ là đang cập nhật, không bịa số hay link.
 */

export type AnnouncementKind = 'tuyen-cong-tac-vien' | 'qua-tang';

export type AnnouncementSection = {
  heading: string;
  items: string[];
};

export type Announcement = {
  id: string;
  kind: AnnouncementKind;
  /** Tiêu đề trên thẻ danh sách và đầu trang chi tiết. */
  title: string;
  /** Một câu tóm tắt, hiện dưới tiêu đề trên thẻ danh sách. */
  summary: string;
  /** Ngày đăng, dạng YYYY-MM-DD. */
  postedAt: string;
  sections: AnnouncementSection[];
};

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'tu-qua-band9',
    kind: 'qua-tang',
    title: 'Tủ quà Band 9: 27 tài liệu miễn phí',
    summary: 'Học đều, giữ chuỗi, rủ bạn cùng học để mở Writing, Speaking và từ vựng Band 8–9.',
    postedAt: '2026-11-18',
    sections: [
      {
        heading: 'Bạn nhận được gì',
        items: [
          '27 tài liệu PDF do Band 9 biên soạn, hơn 5.000 trang: 16 bộ tài liệu (bài mẫu Writing Task 1 và 2, Speaking Part 1, 2, 3, ý tưởng và từ vựng, paraphrase, 60 bài đọc ngắn, động lực 30 ngày) và 11 cuốn sách trọn bộ (IELTS bốn kỹ năng, từ vựng, SAT).',
          'Có bản dịch tiếng Việt, bài tập kèm đáp án và vùng để tự viết.',
          'Quà đầu tiên mở ngay khi bạn đã học thật một ngày.',
        ],
      },
      {
        heading: 'Cách mở thêm quà',
        items: [
          'Mời bạn bè: mỗi bạn được tính khi đã học đủ 3 ngày khác nhau. Các mốc 3, 5, 10, 15, 20, 30 và 50 bạn, kèm số ngày bạn tự học.',
          'Giữ chuỗi ngày học (7, 14, 30, 60 ngày). Đã nhận thì đứt chuỗi cũng không mất.',
          'Học đủ số giờ cộng dồn, hoặc lọt top bảng xếp hạng tháng.',
        ],
      },
      {
        heading: 'Lưu ý',
        items: [
          'Quà dùng cho việc học cá nhân, vui lòng không bán lại.',
          'Nếu thấy lỗi nội dung, hãy báo qua trang Yêu cầu tính năng để chúng tôi sửa.',
        ],
      },
    ],
  },
  {
    id: 'tuyen-ctv-marketing',
    kind: 'tuyen-cong-tac-vien',
    title: 'Tuyển CTV Marketing',
    summary: 'Làm nội dung video ngắn cho Band 9 trên TikTok, Instagram và YouTube Shorts.',
    postedAt: '2026-10-31',
    sections: [
      {
        heading: 'Mô tả công việc',
        items: [
          'Sáng tạo và chỉnh sửa video ngắn cho TikTok, Instagram, YouTube Shorts, X và Threads.',
          'Nội dung làm bằng tiếng Việt, giúp học sinh và phụ huynh hiểu Band 9 dễ hơn.',
          'Làm việc từ xa, tự sắp lịch. Không cần lộ mặt; có thể làm bằng giọng đọc và hình ảnh.',
        ],
      },
      {
        heading: 'Quyền lợi',
        items: [
          'Dùng đầy đủ các tính năng của Band 9.',
          'Thù lao theo số video và hiệu quả. Mức cụ thể sẽ được gửi khi nhận hồ sơ.',
          'Được hướng dẫn quy trình và tiêu chuẩn nội dung từ đầu.',
        ],
      },
      {
        heading: 'Yêu cầu',
        items: [
          'Đã dùng qua Band 9 và hiểu các phần luyện thi.',
          'Quen với TikTok, Instagram, YouTube Shorts.',
          'Có kinh nghiệm làm nội dung là lợi thế. Chưa có kinh nghiệm vẫn nộp hồ sơ được.',
        ],
      },
    ],
  },
];

export function getAnnouncement(id: string | undefined): Announcement | undefined {
  return ANNOUNCEMENTS.find((a) => a.id === id);
}

/** 2026-10-31 → "31/10/2026", cách người Việt vẫn đọc ngày. */
export function formatPostedAt(postedAt: string): string {
  const [y, m, d] = postedAt.split('-');
  return `${d}/${m}/${y}`;
}
