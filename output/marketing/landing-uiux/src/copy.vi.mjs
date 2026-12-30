// 베트남어 문구(보내는 판). 뜻은 copy.ko.mjs의 같은 자리에 있다.
// lời(이익)는 남부 말이다. 하노이 쪽에 보낼 때는 lãi로 바꾼다.
// tua는 매장에서 하는 말, ca는 앱 화면에 적힌 말이다. 페이지는 tua로 말하고 화면 속 글자만 ca다.
export default {
  lang: "vi",
  other: { lang: "ko", label: "한국어", href: "ko/" },
  title: "phần mềm quản lý quán massage",
  description: "Phần mềm quản lý cho quán massage 10–50 KTV. Quầy ghi một dòng; KTV, TV ở quán và chủ quán cùng thấy dòng đó. Vào dùng thử ngay, không cần đăng ký.",
  skip: "Đến phần ghi thử",

  tryNow: "Vào dùng thử ngay",
  askPrice: "Hỏi giá",

  hero: {
    to: "Gửi quán",
    who: "Phần mềm cho quán massage <span class=\"keep\">10–50 KTV</span>",
    // [앞말, 수, 뒷말]
    claim: [["KTV nói ", 4, " tua"], ["Sổ ghi ", 3, " tua"]],
    ask: "Tính theo ai?",
    sub: "Quầy ghi một dòng. KTV, TV ở quán và anh/chị cùng thấy dòng đó.",
    note: "Không cần đăng ký, không cài app.",
    time: "22:05",
    scene: "Linh tự mở điện thoại xem",
    alt: "Màn hình điện thoại của Linh: đã làm hôm nay 4 ca, thu nhập ca hôm nay dự kiến 480.000 VND, bên dưới là danh sách ca trong ngày."
  },

  film: {
    h2: "Sáu câu cả quán hỏi suốt ngày",
    lead: "Phim 37 giây, không lời, số liệu minh họa. Bấm một câu để xem đúng đoạn đó.",
    about: "Phim 37 giây không lời: sáu câu hỏi trong quán lần lượt được trả lời trên màn hình phần mềm.",
    music: "Nhạc: “Horizons”, JMHBM (Beat Mekanik), CC BY 4.0, đã chỉnh sửa.",
    lines: [
      ["KTV nào đang rảnh?", "Linh"],
      ["Phòng nào trống?", "301"],
      ["Còn mấy phút?", "20 phút"],
      ["Đã thanh toán chưa?", "Rồi"],
      ["Em được mấy tua rồi?", "4 tua"],
      ["Tháng này lời bao nhiêu?", "86,4 triệu"]
    ],
    play: "Phát phim",
    pause: "Tạm dừng",
    sound: "Xem có tiếng",
    mute: "Tắt tiếng",
    again: "Xem lại"
  },

  demo: {
    h2: "Anh/chị ghi thử tua thứ tư",
    lead: "Linh đã làm 3 tua. 21:00, anh Minh bước vào, chọn gói 60 phút. Anh/chị đang đứng quầy.",
    book: "Sổ hôm nay",
    who: "Linh",
    tua: "{n} tua",
    guest: "Anh Minh",
    course: "A 60 phút",
    cols: { time: "Giờ", guest: "Khách", course: "Gói" },
    fields: { ktv: "KTV", room: "Phòng", pay: "Thanh toán" },
    ktv: {
      ask: "KTV nào đang rảnh?",
      people: [
        { name: "Mai", done: "Hoàn thành 3, đặt trước 1", state: "use", label: "Đang sử dụng", time: "Dự kiến xong 21:25", no: "Mai đang làm ở phòng 303, khoảng 21:25 mới xong." },
        { name: "Thảo", done: "Hoàn thành 2, đặt trước 2", state: "soon", label: "Sắp có hẹn", time: "Hẹn 21:15 (còn 15 phút)", no: "Thảo có khách hẹn 21:15, không kịp gói 60 phút." },
        { name: "Linh", done: "Hoàn thành 3, đặt trước 1", state: "free", label: "Rảnh ngay", time: "~22:20 (80 phút)" }
      ]
    },
    room: {
      ask: "Phòng nào trống?",
      lift: "Thang máy",
      hall: "Hành lang",
      use: "Đang sử dụng",
      clean: "Đang dọn",
      free: "Phòng trống",
      left: "còn {n} phút",
      no303: "Phòng 303 đang có khách, còn 25 phút nữa.",
      no302: "Phòng 302 đang dọn, chưa vào được.",
      yes: "Xong. TV ở quầy đổi theo, Linh mở điện thoại cũng thấy."
    },
    pay: { ask: "Khách trả bằng gì?", unpaid: "Chưa xác nhận", paid: "Đã thanh toán", cash: "Tiền mặt", bank: "Chuyển khoản" },
    phone: {
      ask: "Em được mấy tua rồi?",
      scene: "22:05. Anh Minh về, phòng 301 tự chuyển sang “Đang dọn”. Linh muốn biết:",
      open: "Chạm để mở máy của Linh",
      yes: "Linh tự xem được: 4 ca, 480.000 VND.",
      alt: "Điện thoại của Linh: đã làm hôm nay 4 ca, thu nhập dự kiến 480.000 VND, còn 15 phút tới ca tiếp theo."
    },
    done: [["Sổ ghi ", 4, " tua"], ["Linh thấy ", 4, " tua"]],
    doneSay: "Bốn lần bấm, không ai phải chạy đi hỏi ai.",
    again: "Ghi lại từ đầu",
    note: "Đây là bản rút gọn, số liệu minh họa. Ở phần mềm thật, màn hình TV tự cập nhật mỗi 30 giây."
  },

  settle: {
    h2: "Cuối ngày khỏi cộng tay",
    lead: "Ca nào xong là được cộng vào. Cuối ngày chỉ còn xem lại rồi xác nhận từng người.",
    cols: { ktv: "KTV", tua: "Tua", pay: "Tiền công" },
    rows: [["Linh", 4, "480.000"], ["Trang", 5, "600.000"], ["Hà", 4, "480.000"], ["Thảo", 4, "480.000"], ["Ngọc", 5, "600.000"], ["Mai", 4, "480.000"], ["Yến", 3, "360.000"], ["My", 3, "360.000"], ["Vy", 2, "240.000"]],
    total: ["9 KTV", "34", "4.080.000"],
    note: "Số liệu minh họa: mỗi ca 120.000 VND.",
    shot: "Màn hình đối soát cuối ngày trong phần mềm",
    alt: "Màn hình đối soát cuối ngày: mỗi KTV một dòng, có giờ vào ra, số ca, số tiền và trạng thái xác nhận. Linh 4 ca, 480.000 VND.",
    change: {
      h3: "Xác nhận rồi mà sổ bị sửa?",
      p: "Phần mềm báo phần chênh lệch và yêu cầu xác nhận lại. Xác nhận lại hay hủy đều phải ghi lý do.",
      rows: [["Đã xác nhận", 4, "480.000"], ["Sổ bây giờ", 3, "360.000"]],
      gap: ["Chênh lệch", "−1", "−120.000"]
    }
  },

  owner: {
    h2: "Chủ không ở quán vẫn nắm được",
    go: "Vào vai chủ quán",
    alt: "Báo cáo tháng trên điện thoại: tổng thanh toán 251.300.000 VND, lợi nhuận ròng 86.400.000 VND.",
    profit: { h3: "Tháng này lời bao nhiêu", p: "Tiền khách đã trả, trừ chi phí ngày và chi phí tháng. Chưa chốt tháng vẫn xem được." },
    trace: {
      h3: "Ai sửa sổ, sửa lúc nào",
      p: "Đổi KTV, giảm giá, thanh toán hay giờ vào, giờ ra đều để lại dấu. Không có nút xóa.",
      time: "29/12/2026 22:41",
      who: "Lễ tân Hoa",
      from: "Đã thanh toán",
      to: "Chưa xác nhận",
      arrow: "đổi thành"
    },
    lock: {
      h3: "Tháng đã khóa sổ",
      p: "Muốn mở lại phải là quản trị viên và phải ghi lý do. Bản đã chốt trước đó vẫn còn."
    }
  },

  roles: {
    h2: "Một cuốn sổ, mỗi người xem phần của mình",
    desk: {
      name: "Quầy",
      p: "Chọn giờ và gói là thấy ngay KTV nào nhận được, còn mấy chỗ. Phòng trùng giờ hoặc ca trước chưa xong thì dòng đó hiện cảnh báo.",
      go: "Vào vai lễ tân",
      alt: "Sổ ở quầy lúc 14:00: anh Minh, gói A 60 phút, KTV Linh, phòng 301, chưa xác nhận thanh toán."
    },
    ktv: {
      name: "KTV",
      p: "Xem ca hôm nay và 7 ngày tới, ở phòng nào, khách dặn gì. Không thấy số điện thoại khách, giá gói hay ca của người khác. Chấm công bằng mã 4 số ở quầy, mã đổi mỗi phút.",
      go: "Vào vai KTV",
      alt: "Điện thoại của KTV: bốn ca hôm nay, mỗi ca 120.000 VND, tổng 480.000 VND."
    },
    hall: {
      name: "Màn hình TV",
      p: "Phòng nào có khách, còn mấy phút, phòng nào đang dọn. Cả quán nhìn lên là biết.",
      alt: "Màn hình TV vẽ sơ đồ từng tầng, mỗi phòng ghi trạng thái và số phút còn lại."
    },
    note: "Màn hình thật, số liệu minh họa."
  },

  start: {
    h2: "Bắt đầu thế nào",
    steps: ["Anh/chị nhắn số KTV, số phòng và bảng giá.", "Chúng tôi nhập sẵn tất cả vào phần mềm.", "Tuần đầu vẫn giữ sổ giấy bên cạnh. Khớp rồi hãy bỏ sổ."]
  },

  faq: {
    h2: "Còn vài câu hỏi nữa",
    items: [
      ["Giá bao nhiêu?", "{price}Bản dùng thử thì miễn phí, không cần thẻ hay đăng ký.", "Nhắn cho chúng tôi số KTV và số phòng, chúng tôi gửi báo giá. "],
      ["Quán đang dùng KiotViet, Sapo rồi thì sao?", "Cứ giữ để bán hàng và xuất hóa đơn. Phần mềm này lo việc trong quán: KTV nào rảnh, phòng nào trống, ai được mấy tua."],
      ["Việc gì phần mềm này không làm?", "Không xuất hóa đơn điện tử, không quản lý kho hay thẻ thành viên, không gửi Zalo hay SMS cho khách, không nối với máy POS. Mấy việc đó quán đang dùng gì thì cứ giữ nguyên."],
      ["Lễ tân lớn tuổi có dùng được không?", "Việc của lễ tân gần giống mấy lần bấm ở phần “ghi thử tua thứ tư”: chọn KTV, chọn phòng, ghi thanh toán. Màn hình có tiếng Việt và tiếng Hàn."],
      ["Ai xem được số liệu của quán?", "Mỗi người một tài khoản. KTV chỉ thấy ca và tiền công của mình. Lịch sử sửa sổ chỉ quản trị viên xem được."],
      ["Tôi không ở quán, hoặc đang ở nước ngoài?", "Có mạng là xem được trên điện thoại. Đây là trang web nên không phải cài app."],
      ["Mất mạng thì sao?", "Phần mềm cần có mạng. Wi-Fi hỏng thì bật 4G của điện thoại là vào lại được."],
      ["Sao bên mình có số của quán tôi?", "Từ thông tin quán đăng công khai trên Google Maps, trang web của quán hoặc Trang Vàng. Không muốn nhận tin nữa thì nhắn “DỪNG”, chúng tôi xóa số và không liên hệ lại."]
    ]
  },

  final: {
    h2: "Ghi một dòng, chúng tôi trả lời",
    // {ktv} {room} 자리에 숫자 칸이 들어간다. keep 안에서는 줄이 갈라지지 않는다
    line: "Quán tôi có <span class=\"keep\">{ktv} KTV</span> <span class=\"keep\">và {room} phòng.</span>",
    ktvLabel: "Số KTV",
    roomLabel: "Số phòng",
    less: "Bớt",
    more: "Thêm",
    message: "Chào {brand}, quán{shop} có {ktv} KTV và {room} phòng. Tôi muốn hỏi giá.",
    shopFallback: " tôi",
    sendZalo: "Gửi qua Zalo",
    sendSms: "Gửi SMS",
    sendMail: "Gửi email",
    call: "Gọi {phone}",
    copy: "Chép tin nhắn",
    copied: "Đã chép tin nhắn. Mở Zalo rồi dán vào là xong.",
    copyFail: "Máy không cho chép tự động. Anh/chị chép dòng này giúp nhé: ",
    mailSubject: "Hỏi về phần mềm quản lý quán massage",
    tonight: "Chưa cần quyết định hôm nay. Tối nay thử hỏi từng KTV làm được mấy tua, rồi so với sổ."
  },

  foot: {
    about: "Phần mềm quản lý quán massage"
  }
};
