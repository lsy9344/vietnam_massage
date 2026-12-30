// 베트남어 문구(보내는 판). 뜻은 copy.ko.mjs의 같은 자리에 있다.
// lời(이익)는 남부 말이다. 하노이 쪽에 보낼 때는 lãi로 바꾼다.
// tua는 매장에서 하는 말, ca는 앱 화면에 적힌 말이다. 페이지는 tua로 말하고 화면 속 글자만 ca다.
export default {
  lang: "vi",
  other: { lang: "ko", label: "한국어", href: "ko/" },
  title: "phần mềm quản lý quán massage",
  description: "Phần mềm quản lý cho quán massage 10–50 KTV. Quầy ghi một dòng; anh/chị, KTV và TV ở quán cùng thấy dòng đó. Xem quán mẫu ngay, không cần đăng ký.",
  skip: "Đến phần ghi thử",

  // 이 말이 붙은 버튼은 모두 견본 매장의 사장 화면으로 간다
  tryNow: "Xem quán mẫu",
  askPrice: "Hỏi giá",

  hero: {
    to: "Gửi quán",
    // [앞말, 수, 뒷말]
    claim: [["KTV nói ", 4, " tua"], ["Sổ ghi ", 3, " tua"]],
    ask: "Tính theo ai?",
    sub: "Phần mềm cho quán massage <span class=\"keep\">10–50 KTV.</span> Quầy ghi một dòng là anh/chị, KTV và cả TV ở quán cùng thấy.",
    note: "Vào thẳng vai chủ quán của quán mẫu {demoName}. Không cần <span class=\"keep\">đăng ký,</span> không cài app.",
    // 늘 보이고 그 자리에서 펼쳐진다
    why: {
      ask: "Vì sao tôi nhận được tin này?",
      p: "Từ thông tin quán đăng công khai trên Google Maps, trang web của quán hoặc Trang Vàng. Không muốn nhận tin nữa thì nhắn “DỪNG”, chúng tôi xóa số và không liên hệ lại."
    },
    time: "22:05",
    scene: "KTV Linh tự mở máy xem, đúng 4\u00a0tua",
    alt: "Màn hình điện thoại của Linh: đã làm hôm nay 4 ca, thu nhập ca hôm nay dự kiến 480.000 VND, bên dưới là danh sách ca trong ngày."
  },

  film: {
    h2: "Xem màn hình thật trong 37\u00a0giây",
    lead: "Phim không lời, số liệu minh họa. Bấm câu nào, phim chạy từ câu đó.",
    about: "Phim 37 giây không lời: sáu câu hỏi trong quán lần lượt được trả lời trên màn hình phần mềm.",
    // 영상에는 여섯 질문이 나오지만, 체험에서 해 보지 않은 셋만 적는다. 시각은 site.js의 film.asks에 같은 순서로 있다
    lines: [
      ["Còn mấy phút?", "20 phút"],
      ["Đã thanh toán chưa?", "Rồi"],
      ["Tháng này lời bao nhiêu?", "86,4 triệu"]
    ],
    play: "Phát phim",
    pause: "Tạm dừng",
    sound: "Xem có tiếng",
    mute: "Tắt tiếng",
    again: "Xem lại",
    // 곡의 이용 조건(CC BY 4.0)이다. 소리가 켜져 있는 동안 영상 위쪽에 보인다
    music: "Nhạc: “Horizons”, JMHBM (Beat Mekanik), CC BY 4.0, đã chỉnh sửa."
  },

  demo: {
    h2: "Anh/chị ghi thử tua thứ tư",
    lead: "Linh đã làm 3 tua. 21:00, anh Minh bước vào, chọn gói 60 phút.",
    book: "Sổ hôm nay",
    bookOf: "Sổ hôm nay của {shop}",
    who: "Linh",
    tua: "{n} tua",
    guest: "Anh Minh",
    course: "A 60 phút",
    cols: { time: "Giờ", guest: "Khách", course: "Gói" },
    fields: { ktv: "KTV", room: "Phòng", pay: "Thanh toán" },
    // 단계마다 제목(ask)과 안내(say)가 있다. 틀리면 no, 맞으면 yes가 안내 자리에 들어간다
    ktv: {
      ask: "Chọn KTV đang rảnh",
      say: "Cần trống 60\u00a0phút, từ 21:00.",
      people: [
        { name: "Mai", done: "Hoàn thành 3, đặt trước 1", state: "use", label: "Đang làm", time: "Dự kiến xong 21:25", no: "Mai đang làm ở phòng 303, khoảng 21:25 mới xong." },
        { name: "Thảo", done: "Hoàn thành 2, đặt trước 2", state: "soon", label: "Sắp có hẹn", time: "Hẹn 21:15 (còn 15 phút)", no: "Thảo có khách hẹn 21:15, không kịp gói 60 phút." },
        { name: "Linh", done: "Hoàn thành 3, đặt trước 0", state: "free", label: "Rảnh ngay", time: "Đến khi đóng cửa" }
      ]
    },
    room: {
      ask: "Chọn phòng trống",
      say: "Đã ghi Linh vào dòng 21:00.",
      lift: "Thang máy",
      hall: "Hành lang",
      use: "Đang sử dụng",
      clean: "Đang dọn",
      free: "Phòng trống",
      left: "còn {n} phút",
      no303: "Phòng 303 đang có khách, còn 25 phút nữa.",
      no302: "Phòng 302 đang dọn, chưa vào được.",
      yes: "Đã ghi. TV, máy Linh và máy anh/chị đều có dòng này."
    },
    pay: { ask: "Khách trả bằng gì?", say: "Đã ghi phòng 301. Ba nơi ở trên đều có dòng này.", cash: "Tiền mặt", bank: "Chuyển khoản" },
    phone: {
      ask: "Linh hỏi: “Em được mấy tua rồi?”",
      say: "22:05. Anh Minh về, phòng 301 tự chuyển “Đang\u00a0dọn”.",
      time: "22:05",
      open: "Chạm để mở máy của Linh",
      yes: "Linh tự xem được: 4 tua, 480.000 VND.",
      alt: "Điện thoại của Linh: đã làm hôm nay 4 ca, thu nhập dự kiến 480.000 VND, hôm nay không còn ca nào."
    },
    // 적은 한 줄이 보이는 세 곳. start는 적기 전, room·pay·phone은 그 단계를 누른 뒤, phoneOpen은 휴대전화 단계가 열릴 때(22:05)
    seen: {
      h3: "Dòng này hiện ở",
      at: [
        ["tv", "TV ở quán", { start: "301 trống", room: "301, Linh, còn 60 phút", phoneOpen: "301 đang dọn" }],
        ["linh", "Máy Linh", { start: "Chưa có tua mới", room: "21:00, phòng 301", phone: "Hôm nay 4 tua, 480.000" }],
        ["owner", "Máy anh/chị", { start: "Chưa có dòng mới", room: "Linh, 301, chưa thanh toán", pay: "Linh, 301, {pay}" }]
      ]
    },
    done: [["Sổ ghi ", 4, " tua"], ["Linh thấy ", 4, " tua"]],
    doneSay: "Quầy quên ghi thì Linh mở máy là thấy thiếu, nói luôn trong ngày.",
    again: "Ghi lại từ đầu",
    note: "Đây là bản rút gọn, số liệu minh họa. Ở phần mềm thật, TV ở quán tự cập nhật mỗi 30 giây."
  },

  owner: {
    h2: "Chủ không ở quán vẫn nắm được",
    lead: "Xong tua là tiền công tự cộng. Cuối ngày chỉ còn xem lại rồi xác nhận.",
    // 체험에서 적은 바로 그 21:00 줄이 나중에 고쳐진다. 첫 화면의 “4콜 / 3콜”이 여기서 풀린다
    trace: {
      h3: "Linh nói 4 tua, sổ ghi 3. Vì\u00a0sao?",
      say: "Lúc xác nhận vẫn là 4. Đến 23:41, lễ tân Hoa đổi KTV của dòng 21:00.",
      from: "Linh",
      to: "Vy",
      swap: ", đổi thành ",
      time: "23:41",
      who: "Lễ tân Hoa",
      cols: ["KTV", "Xác nhận", "Bây giờ", "Chênh lệch"],
      // [이름, 확정한 콜, 지금 장부의 콜, 차이]
      rows: [["Linh", 4, 3, "−120.000"], ["Thảo", 4, 4, "0"], ["Yến", 3, 3, "0"], ["Vy", 2, 3, "+120.000"]],
      total: ["Cộng", 13, 13, "0"],
      note: "Số liệu minh họa, mỗi tua 120.000 VND.",
      p: ["Tổng vẫn 13 tua, nhìn tổng thì không biết. Phần mềm báo chênh lệch của từng người và yêu cầu xác nhận lại.", "Khỏi phải tin lời ai. Đổi KTV, giảm giá, thanh toán, giờ vào ra đều để lại dấu, không có nút xóa."]
    },
    month: {
      h3: "Giữa tháng đã biết lời bao nhiêu",
      p: "Đã khóa sổ thì muốn mở lại phải ghi lý do.",
      rows: [["Khách đã trả", "", "251.300.000"], ["Chi phí ngày", "chi tiêu, tiền công KTV, thưởng ngày", "−152.900.000"], ["Chi phí tháng", "thưởng tháng, phụ cấp đủ công", "−12.000.000"]],
      total: ["Còn lời", "86.400.000"],
      note: "Số liệu minh họa, đơn vị VND.",
      alt: "Báo cáo tháng trên điện thoại: tổng thanh toán 251.300.000 VND, lợi nhuận ròng 86.400.000 VND."
    }
  },

  roles: {
    h2: "Một cuốn sổ, mỗi người xem phần của mình",
    lead: "Mỗi tài khoản thấy dòng 21:00 một khác.",
    // 같은 줄을 세 사람이 본 모습. null은 가린 칸이고, hidden은 읽어 주는 프로그램과 범례가 쓰는 말이다
    who: ["Anh/chị", "Quầy", "KTV"],
    line: ["Dòng 21:00", "21:00, Anh Minh, A 60\u00a0phút, phòng\u00a0301"],
    rows: [
      ["SĐT khách", "<span class=\"tel\"><span>09xx xxx </span></span>345", "<span class=\"tel\"><span>09xx xxx </span></span>345", null],
      ["Giá gói", "450.000", "450.000", null],
      ["Ai sửa, lúc nào", "Hoa, 23:41", null, null]
    ],
    hidden: "không thấy",
    desk: {
      name: "Quầy",
      p: "Phòng trùng giờ hoặc tua trước chưa xong thì dòng đó hiện cảnh báo.",
      go: "Vào vai lễ tân"
    },
    ktv: {
      name: "KTV",
      p: "Chỉ thấy tua của mình, hôm nay và 7\u00a0ngày tới. Chấm công bằng mã 4 số ở quầy, mã đổi mỗi phút.",
      go: "Vào vai KTV"
    },
    alt: "Sổ ở quầy lúc 14:00: anh Minh, gói A 60 phút, KTV Linh, phòng 301, chưa xác nhận thanh toán.",
    note: "Màn hình thật, số liệu minh họa."
  },

  faq: {
    h2: "Còn vài câu hỏi nữa",
    items: [
      ["Đang dùng KiotViet, Sapo thì sao?", "Cứ giữ để bán hàng và xuất hóa đơn. Phần mềm này lo việc trong quán: KTV nào rảnh, phòng nào trống, ai được mấy tua."],
      ["Việc gì phần mềm này không làm?", "Không xuất hóa đơn điện tử, không quản lý kho hay thẻ thành viên, không gửi Zalo hay SMS cho khách, không nối với máy POS. Mấy việc đó quán đang dùng gì thì cứ giữ nguyên."],
      ["Lễ tân lớn tuổi có dùng được không?", "Việc của lễ tân gần giống mấy lần bấm ở phần “ghi thử tua thứ tư”: chọn KTV, chọn phòng, ghi thanh toán. Màn hình có tiếng Việt và tiếng Hàn."],
      ["Không ở quán, hoặc quán mất mạng?", "Phần mềm cần có mạng. Ở đâu có mạng cũng xem được trên điện thoại, không phải cài app. Wi-Fi ở quán hỏng thì bật 4G là vào lại được."]
    ]
  },

  final: {
    h2: "Hỏi giá bằng một dòng",
    // site.config.json의 price가 비어 있을 때의 첫 문장
    noPrice: "Sửa hai con số cho đúng quán, rồi gửi.",
    // 화면에 보이는 문장이 그대로 복사된다. {ktv} {room} 자리에 숫자 칸이, {shop} 자리에 가게 이름이 들어간다
    message: "Chào {brand}, quán{shop} có <span class=\"keep\">{ktv} KTV</span> và <span class=\"keep\">{room} phòng.</span> <span class=\"keep\">Tôi muốn hỏi giá.</span>",
    shopFallback: " tôi",
    ktvLabel: "Số KTV",
    roomLabel: "Số phòng",
    less: "Bớt",
    more: "Thêm",
    how: "Bấm là tin nhắn được chép sẵn. Zalo mở ra thì dán vào rồi gửi.",
    sendZalo: "Gửi qua Zalo",
    sendSms: "Gửi SMS",
    sendMail: "Gửi email",
    call: "Gọi {phone}",
    copy: "Chép tin nhắn",
    copied: "Đã chép tin nhắn. Dán vào Zalo hoặc SMS rồi gửi là xong.",
    copyFail: "Máy không cho chép tự động. Anh/chị chép dòng này giúp nhé: ",
    mailSubject: "Hỏi về phần mềm quản lý quán massage",
    start: {
      h3: "Gửi xong thì sao?",
      steps: ["Chúng tôi gửi báo giá.", "Đồng ý thì gửi bảng giá của quán, chúng tôi nhập sẵn vào phần mềm.", "Tuần đầu vẫn giữ sổ giấy bên cạnh. Khớp rồi hãy bỏ sổ."]
    }
  },

  tonight: {
    // null은 사장이 오늘 밤 채울 빈칸이다. blank는 읽어 주는 프로그램이 그 자리에서 읽는 말이다
    claim: [["KTV nói ", null, " tua"], ["Sổ ghi ", null, " tua"]],
    blank: "mấy",
    p: "Chưa cần quyết định hôm nay. Tối nay hỏi từng KTV được mấy tua, rồi so với sổ."
  },

  foot: { about: "Phần mềm quản lý quán massage" }
};
