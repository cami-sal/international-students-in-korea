/*!
 * International Students in Korea — Datasets & Narrative Steps
 * Copyright © 2026 Camila Saldivia. All rights reserved.
 * Data: Ministry of Education / KEDI (1999–2026), KOSTAT (2018), Seoul Survey (2025).
 */
(() => {
  "use strict";

  const C = {
    v: "var(--v)",
    c: "var(--c)",
    u: "var(--u)",
    l: "var(--l)",
    o: "var(--o)",
    m: "var(--m)",
    n: "var(--n-dot)"
  };

  const NAT = [
    ["c", "China"],
    ["v", "Vietnam"],
    ["u", "Uzbekistan"],
    ["l", "Mongolia"],
    ["o", "Others"]
  ];

  const PRG = [
    ["l", "Language course"],
    ["c", "Undergraduate"],
    ["o", "Graduate school"],
    ["n", "Other training"]
  ];

  const GEN = [
    ["v", "Women"],
    ["c", "Men"]
  ];

  const K = (c, t) => `<b class="k" style="background:color-mix(in srgb,var(--${c}) 30%,#ffffff)">${t}</b>`;

  const MINI_PERSON_SHAPES =
    '<circle cx="12" cy="6" r="5.5"/><rect x="4" y="13" width="16" height="15" rx="6"/>' +
    '<rect class="am a1" x="5.2" y="16" width="3.6" height="12.5" rx="1.8"/>' +
    '<rect class="am a2" x="15.2" y="16" width="3.6" height="12.5" rx="1.8"/>' +
    '<rect x="6.5" y="24" width="4.5" height="15" rx="2"/><rect x="13" y="24" width="4.5" height="15" rx="2"/>';

  const P = (n, col) =>
    `<span class="pnum">${n}<svg class="inline-person inline-person-sm" viewBox="0 0 24 40" aria-hidden="true" style="fill:var(--${col})">${MINI_PERSON_SHAPES}</svg></span>`;

  // Simplified KOSTAT (2018) provincial boundaries for South Korea (viewBox -60 0 440 379)
  const MP = {
    "Seoul": "M52 64L57 65L58 71L57 74L61 72L62 75L59 76L60 78L60 80L54 83L53 80L46 83L44 78L41 80L41 75L38 74L40 71L44 72L46 72L46 68L48 67L50 69Z",
    "Busan": "M163 251L162 246L161 248L161 245L159 247L159 245L158 247L155 247L154 246L155 244L153 242L157 241L157 242L157 242L158 238L164 237L165 234L171 232L172 228L171 227L174 228L176 226L179 226L180 229L181 229L182 230L182 230L179 231L177 240L175 242L171 242L172 245L171 247L171 246L170 247L170 247L170 246L170 245L170 246L169 246L168 245L168 244L167 244L165 249L165 247L165 250L163 249Z",
    "Daegu": "M147 182L150 185L150 188L151 191L150 193L149 193L148 196L146 198L147 202L143 204L143 201L140 201L138 203L136 208L129 210L131 208L128 204L132 204L130 200L132 196L135 196L133 194L130 193L130 190L134 187L135 188L134 190L136 191L138 187L138 184L139 186L143 183Z",
    "Incheon": "M32 68L37 72L40 72L37 77L39 81L35 86L33 86L32 88L32 89L31 89L32 89L27 89L28 89L28 88L32 88L29 86L29 83L30 83L30 84L31 83L30 83L29 83L29 81L28 82L28 81L30 81L28 80L31 79L31 78L29 78L29 74L27 72L30 71ZM19 55L24 61L24 66L25 70L24 70L24 72L24 71L17 71L16 70L15 69L18 67L17 64L14 63L14 58L17 55Z",
    "Gwangju": "M38 235L37 237L40 238L47 235L49 240L52 241L52 244L48 248L47 247L40 249L37 249L38 248L36 245L32 246L31 243L33 241L32 239L35 238L36 235Z",
    "Daejeon": "M74 149L74 151L77 152L79 150L80 154L81 153L83 155L81 156L80 159L79 167L76 169L72 164L72 168L70 170L67 166L68 164L65 163L67 159L67 154L71 153L72 149Z",
    "Ulsan": "M173 203L179 204L179 207L181 208L184 205L190 207L191 212L190 217L189 217L190 219L187 220L186 215L186 218L185 218L186 218L187 219L187 219L185 221L185 221L184 220L184 219L183 219L186 223L184 223L185 228L182 230L180 229L179 226L176 226L177 224L176 222L174 223L170 218L167 217L168 216L164 216L163 214L166 212L165 209L167 207L169 208L169 204Z",
    "Sejong": "M61 132L68 135L67 138L68 142L70 144L73 143L74 145L74 148L72 149L70 153L65 154L62 152L62 149L61 147L63 143L60 141L60 135L58 133Z",
    "Gyeonggi": "M37 110L37 109L33 105L33 103L32 103L34 102L31 102L32 100L31 100L32 97L32 94L30 93L32 93L31 92L30 93L30 93L30 93L31 92L32 92L33 93L33 95L37 95L39 97L39 94L40 94L40 92L42 94L42 94L41 92L38 92L33 90L29 91L27 92L31 94L32 99L30 98L30 99L30 96L28 97L29 98L28 99L29 97L27 98L26 99L25 97L27 96L25 93L26 94L27 92L27 92L29 91L34 89L37 85L39 86L39 85L39 86L39 85L37 85L39 81L37 79L38 74L41 75L41 80L44 78L46 83L51 80L55 83L60 79L59 77L62 75L61 72L57 74L58 71L57 65L53 64L51 65L50 68L50 69L48 67L46 68L46 72L43 73L40 71L40 72L37 72L32 68L30 71L26 71L24 66L24 59L28 60L32 58L32 54L34 52L33 52L33 46L41 43L43 41L43 35L46 33L49 33L48 32L50 27L51 27L57 23L58 26L60 26L62 32L64 33L67 30L68 31L67 34L69 36L76 35L77 42L82 43L82 45L85 46L85 52L81 55L82 56L81 57L82 60L80 63L83 63L82 68L83 69L86 67L91 72L96 72L99 74L94 78L97 80L97 83L94 87L94 98L91 103L87 102L87 106L85 107L85 108L84 108L83 110L78 109L77 112L73 113L74 115L72 117L68 118L68 120L59 115L46 120L41 114L39 113L40 111Z",
    "Gangwon": "M142 33L158 55L168 66L167 68L171 72L171 74L171 75L173 78L172 78L171 79L173 78L176 84L179 86L180 90L185 96L184 101L185 103L180 105L177 108L178 110L175 110L170 106L168 108L160 107L159 110L152 106L150 111L143 107L138 107L136 104L132 106L130 102L125 104L123 102L127 98L123 98L120 96L117 98L115 97L114 99L110 100L109 96L106 95L103 97L104 101L96 103L93 98L94 92L95 91L94 87L97 83L97 80L94 78L99 74L96 72L91 72L86 67L82 69L82 67L83 62L80 62L82 60L81 57L81 54L85 52L86 47L82 45L82 43L77 42L76 35L69 36L67 34L68 31L67 30L64 33L62 32L60 26L58 26L57 23L59 21L65 20L68 21L73 19L79 22L84 19L90 20L95 19L98 22L104 21L108 24L109 21L112 21L117 19L124 12L126 7L125 1L128 0L131 4L132 8L134 11L134 13L142 28L141 29L141 30L141 29L142 29L143 30Z",
    "Chungbuk": "M67 135L72 130L74 131L75 130L74 127L69 123L68 118L72 117L74 115L73 113L77 112L78 109L83 110L84 108L85 108L85 107L87 106L87 102L90 103L93 98L96 103L101 101L102 102L104 101L103 97L106 95L109 96L110 100L114 99L115 97L117 98L120 96L123 98L127 98L123 102L125 104L130 102L132 106L136 104L138 107L143 107L145 108L144 110L142 109L140 111L139 113L133 118L132 122L133 124L132 126L126 126L122 122L121 124L120 124L120 126L115 125L113 127L111 126L110 131L112 133L105 131L104 135L101 135L104 136L104 141L101 137L99 139L100 140L96 141L97 142L100 143L103 147L101 149L101 153L100 155L102 158L99 161L99 164L101 164L102 162L106 165L109 164L111 165L110 166L111 169L107 169L108 172L106 178L101 181L99 180L94 182L91 180L90 179L89 180L85 174L85 168L82 167L82 165L79 166L80 159L81 156L83 155L81 153L80 154L79 150L77 152L74 151L74 145L73 143L70 144L68 142L67 138L68 136Z",
    "Chungnam": "M16 141L15 143L18 149L18 151L19 152L19 155L13 152L14 148L12 142L15 140ZM30 113L39 115L41 120L43 121L51 117L57 117L58 115L60 115L67 119L69 121L69 123L70 123L70 125L74 127L75 130L70 130L71 132L67 135L61 132L58 133L60 135L60 141L63 143L61 147L62 149L62 152L65 154L67 154L67 159L65 163L68 164L67 166L70 170L72 168L72 164L73 167L76 169L81 165L82 167L85 168L85 174L87 178L86 178L86 180L87 181L86 181L86 183L81 180L82 183L80 184L77 184L76 181L74 182L70 174L65 175L65 177L63 176L59 177L58 179L55 177L54 173L49 172L45 173L44 179L37 181L36 183L32 183L32 181L30 178L31 177L31 176L29 176L27 173L26 174L24 172L23 174L22 172L24 171L26 164L24 162L23 160L26 158L22 156L23 153L25 152L23 153L22 151L21 142L15 139L11 142L11 139L12 138L9 134L10 132L8 133L6 136L3 136L3 134L4 133L6 134L7 132L4 130L3 130L3 132L1 133L2 131L1 129L3 128L3 124L5 126L4 125L6 123L5 121L6 120L9 119L10 120L11 120L11 116L12 115L12 119L13 121L11 123L13 124L11 125L11 127L14 126L13 124L13 123L15 125L15 122L19 120L17 119L18 118L18 117L17 118L13 116L17 115L13 114L15 112L18 112L20 113L23 108Z",
    "Jeonbuk": "M45 173L54 173L55 177L58 179L59 177L63 176L65 177L65 175L70 174L73 181L74 182L76 181L77 184L79 184L82 183L81 180L86 183L86 181L87 181L86 180L87 178L89 180L90 179L91 180L94 182L99 180L101 181L103 187L101 189L100 190L99 192L93 194L92 197L89 199L89 203L86 208L87 210L84 214L87 215L88 219L87 221L89 222L86 227L86 229L85 231L84 231L78 227L76 228L73 232L71 230L66 231L64 230L63 231L62 229L57 232L54 230L55 227L53 225L54 223L53 220L51 221L50 223L50 225L48 225L45 222L42 221L41 219L36 221L37 224L35 225L35 227L32 228L31 231L28 230L28 232L25 231L24 228L23 228L22 226L22 224L22 223L19 223L22 216L23 217L26 215L28 216L30 213L33 215L32 212L23 212L21 210L21 208L26 204L24 202L22 196L27 205L30 201L30 197L35 197L33 191L29 191L30 187L28 187L28 190L28 189L27 190L27 187L25 188L23 194L20 196L20 195L22 194L25 188L24 185L36 184L37 181L44 179Z",
    "Jeonnam": "M9 282L12 283L12 285L14 284L16 287L15 292L13 295L13 293L12 295L11 294L12 296L11 297L11 296L10 295L10 297L6 297L7 298L5 299L2 298L3 296L1 296L0 292L2 292L1 291L5 287L6 288ZM48 292L44 291L45 293L40 290L39 291L39 280L38 288L36 289L37 290L33 294L29 295L29 301L26 300L24 302L24 298L23 297L23 298L22 298L22 298L22 298L22 299L22 299L21 299L21 298L22 297L22 296L21 296L21 296L21 296L23 296L22 294L24 294L23 292L22 293L20 292L22 291L20 290L21 287L20 286L21 286L18 284L16 286L16 284L12 283L12 282L9 280L11 279L9 278L9 276L11 270L13 271L15 274L17 272L15 271L16 269L20 268L20 267L16 268L14 267L18 264L16 261L17 259L16 253L15 259L12 258L13 257L11 255L12 254L13 255L15 254L13 253L17 251L16 250L15 250L13 247L12 250L9 249L10 251L9 252L7 252L8 249L4 248L3 247L5 245L9 246L8 245L9 243L13 244L14 242L13 246L15 246L14 248L16 249L17 247L16 248L18 249L17 250L19 251L18 250L20 248L19 247L21 246L18 245L15 241L16 238L14 240L14 238L13 239L11 237L14 234L13 233L16 233L17 227L20 229L18 226L18 223L22 223L22 224L22 226L23 228L24 228L24 231L28 232L28 230L31 231L32 228L35 227L35 225L37 224L36 221L41 219L42 221L45 222L48 225L50 225L50 223L51 221L53 220L54 223L53 225L55 227L54 230L57 232L62 229L63 231L64 230L66 231L71 230L73 232L76 228L78 227L83 231L86 235L86 240L96 252L94 256L95 258L93 258L94 256L93 256L91 259L89 258L89 260L87 261L87 260L88 259L85 258L84 259L86 260L85 262L87 265L91 262L95 263L95 267L93 269L94 271L91 272L88 270L88 274L86 274L87 275L86 275L88 279L84 277L84 279L82 275L84 274L82 273L85 271L83 266L81 266L82 264L81 261L79 262L79 264L74 265L71 264L75 266L73 268L74 269L72 271L75 276L79 278L77 278L79 279L80 281L79 283L74 282L74 284L76 285L76 287L72 288L73 289L70 289L69 291L70 292L69 292L66 289L67 288L66 287L58 286L58 284L60 281L61 281L62 277L64 277L65 273L67 273L67 276L69 276L71 273L70 270L66 272L65 270L62 274L58 274L54 279L49 279L52 280L50 283L52 283L49 288L50 290L48 289Z",
    "Gyeongbuk": "M188 120L192 129L191 132L191 135L188 139L190 147L186 163L186 169L189 176L186 179L186 181L189 181L187 182L188 181L188 183L190 184L196 177L198 182L194 188L195 192L190 207L184 205L181 208L179 207L179 204L173 202L169 204L169 208L167 207L164 210L160 208L152 213L147 211L141 212L138 209L138 203L141 201L143 201L143 204L147 202L146 198L148 196L149 193L151 192L150 188L150 185L147 182L143 183L139 186L138 184L138 187L136 191L134 190L135 188L134 187L130 190L130 193L133 194L135 196L132 196L130 200L132 204L128 204L131 208L129 210L128 208L125 207L121 208L117 207L117 206L119 205L119 203L117 198L115 198L115 195L112 194L108 195L107 193L104 193L103 190L101 190L101 188L103 187L101 181L106 178L108 172L107 169L111 169L110 166L111 165L109 164L106 165L102 162L101 164L99 164L99 161L102 158L100 155L101 153L101 149L103 147L100 143L96 141L100 140L99 139L101 137L104 141L104 136L101 135L104 135L105 131L112 133L110 131L111 126L113 127L115 125L120 126L120 124L121 124L122 122L126 126L132 126L133 124L132 122L133 118L139 113L141 110L144 110L145 108L151 111L152 106L159 110L160 107L168 108L170 106L175 110L178 110L177 108L184 103L185 103L186 106L189 109L188 111Z",
    "Gyeongnam": "M102 263L105 267L107 265L112 266L111 271L110 272L111 273L109 274L109 272L105 273L105 269L102 269L103 272L100 272L99 270L100 269L97 263L98 260L100 260L100 257L104 257ZM146 268L144 269L146 271L146 272L143 271L144 273L140 274L142 272L140 271L142 269L139 269L140 268L138 268L141 267L141 264L137 265L137 266L135 262L138 258L143 261L141 256L142 255L145 256L145 253L146 254L146 250L149 252L147 253L149 257L147 261L150 260L149 262L149 264L148 264L149 264L150 268L146 266ZM133 246L135 247L133 248L132 249L128 250L129 250L129 252L130 252L130 250L133 250L134 248L135 249L134 250L136 252L134 254L131 253L133 255L132 262L133 261L133 259L135 261L132 264L130 265L129 263L132 262L130 262L130 262L129 261L129 262L128 261L126 262L125 260L128 259L126 256L125 259L123 260L123 257L122 257L119 257L119 260L117 259L115 261L114 260L115 258L111 258L110 256L111 255L110 251L111 247L110 248L109 251L108 251L109 250L108 249L109 250L107 250L106 251L109 252L108 254L106 253L104 254L103 252L102 256L99 257L99 256L97 257L98 257L97 258L97 258L97 258L96 258L94 255L96 252L95 249L86 240L86 235L84 232L86 230L86 227L89 222L87 221L88 219L87 215L84 214L87 210L86 208L89 203L89 199L92 197L93 194L99 192L100 190L101 189L102 191L103 190L104 193L115 195L115 198L117 198L119 203L119 205L117 206L117 207L128 208L129 211L133 208L136 208L137 206L138 205L138 209L141 212L147 211L151 213L156 212L158 208L161 209L163 210L166 210L166 212L163 214L164 216L168 216L167 217L170 218L172 222L176 222L177 224L175 228L171 227L172 228L171 231L165 234L164 237L158 238L157 242L157 241L153 242L156 245L154 248L152 248L153 246L152 245L151 246L152 246L151 249L150 246L147 246L147 243L146 245L144 242L142 243L141 239L143 238L144 238L141 238L140 240L142 243L140 244L142 244L141 245L143 247L142 248L144 248L140 249L142 248L140 248L141 247L139 246L138 245L137 246Z",
    "Jeju": "M46 357L46 359L48 361L47 362L48 363L46 363L46 366L44 367L42 371L39 371L37 374L21 377L20 376L13 376L10 379L4 373L4 369L12 360L30 355L31 354L32 355L38 353L41 354L42 356Z"
  };

  // Province label anchor points
  const MC = {
    "Seoul": [48, 73],
    "Busan": [169, 238],
    "Daegu": [141, 196],
    "Incheon": [34, 79],
    "Gwangju": [42, 242],
    "Daejeon": [73, 161],
    "Ulsan": [177, 216],
    "Sejong": [66, 143],
    "Gyeonggi": [74, 72],
    "Gangwon": [120, 56],
    "Chungbuk": [83, 138],
    "Chungnam": [44, 147],
    "Jeonbuk": [59, 203],
    "Jeonnam": [51, 261],
    "Gyeongbuk": [143, 160],
    "Gyeongnam": [131, 226],
    "Jeju": [26, 366]
  };

  // Province stats: [2016 total, 2026 total, 2026 women, 2026 language course]
  const PR = {
    "Seoul": [49500, 96078, 66100, 19872],
    "Busan": [7166, 24328, 12410, 5293],
    "Daegu": [3329, 8929, 5111, 3069],
    "Incheon": [2159, 5875, 3422, 1030],
    "Gwangju": [3471, 7984, 3940, 1752],
    "Daejeon": [5991, 14371, 7619, 3282],
    "Ulsan": [1096, 1555, 683, 378],
    "Sejong": [722, 1356, 634, 65],
    "Gyeonggi": [8660, 59669, 31103, 13269],
    "Gangwon": [2185, 8650, 3905, 878],
    "Chungbuk": [2966, 14454, 5715, 1462],
    "Chungnam": [5081, 16477, 7943, 4747],
    "Jeonbuk": [3057, 12272, 5761, 1829],
    "Jeonnam": [1364, 6178, 2599, 1076],
    "Gyeongbuk": [4737, 22456, 10095, 3353],
    "Gyeongnam": [1429, 5427, 2605, 1649],
    "Jeju": [1349, 1405, 707, 266]
  };

  // Historical total international students (1999-2026)
  const TOT = [
    3418, 3980, 4690, 5776, 7962, 16832, 22526, 32557, 49270, 63952,
    75850, 83842, 89537, 86878, 85923, 84891, 91332, 104262, 123858, 142205,
    160165, 153695, 152281, 166892, 181842, 208962, 253434, 307464
  ];

  // Nationality breakdown by year (KEDI April 1 annual statistics, 2010-2026):
  // [China, Vietnam, Uzbekistan, Mongolia, Others]
  // Note: 2010-2014 include ethnic-Korean diaspora rows (재XX동포) with their home country to match KEDI's post-2014 methodology.
  const NY = {
    2010: [59490, 1919, 427, 3335, 18671],
    2011: [60935, 2332, 521, 3700, 22049],
    2012: [57399, 2458, 546, 3799, 22676],
    2013: [52313, 3013, 628, 3904, 26065],
    2014: [50336, 3181, 754, 3126, 27494],
    2015: [54214, 4451, 1066, 3138, 28463],
    2016: [60136, 7459, 1588, 4456, 30623],
    2017: [68184, 14614, 2716, 5384, 32960],
    2018: [68537, 27061, 5496, 6768, 34343],
    2019: [71067, 37426, 7492, 7381, 36799],
    2020: [67030, 38337, 9104, 6842, 32382],
    2021: [67348, 35843, 8242, 6028, 34820],
    2022: [67439, 37940, 8608, 7348, 45557],
    2023: [68065, 43361, 10409, 10375, 49632],
    2024: [72020, 56003, 12025, 12317, 56597],
    2025: [76541, 75144, 15786, 15270, 70693],
    2026: [78890, 96834, 20876, 17189, 93675]
  };

  // Country drill-down for "Others" (April 2026, excluding China, Vietnam & Uzbekistan; total = 110,864 across 188 countries)
  const DR = [
    ["Nepal", 20118],
    ["Mongolia", 17189],
    ["Myanmar", 11372],
    ["Bangladesh", 6564],
    ["Japan", 5560],
    ["Russia", 3654],
    ["United States", 3537],
    ["Indonesia", 2897],
    ["Kyrgyzstan", 2860],
    ["France", 2853],
    ["Kazakhstan", 2630],
    ["Pakistan", 2439],
    ["176 more countries", 29191]
  ];

  // Section 1: Historical timeline & nationality race steps
  const LINE_NOTE = "Source: KEDI annual statistics (2010–2026) · Others = everyone except China, Vietnam and Uzbekistan";

  const TS = [
    {
      h: "1999–2007: the first wave",
      t: `In 1999 Korea hosted ${P("3,418", "c")} international students. By 2007 there were ${P("49,270", "l")}, and by 2010 the count had reached ${P("83,842", "u")}.`,
      from: 1999,
      lim: 2007,
      col: "c",
      mode: "t"
    },
    {
      h: "2008–2014: growth stalls",
      t: `The total peaked at ${P("89,537", "o")} in 2011 and then slipped to ${P("84,891", "v")} by 2014.`,
      from: 2008,
      lim: 2014,
      col: "l",
      mode: "t"
    },
    {
      h: "2015–2019: the rebound",
      t: `From ${P("91,332", "u")} in 2015 to ${P("160,165", "c")} in 2019, the number of students grew by 75% in just four years.`,
      from: 2015,
      lim: 2019,
      col: "u",
      mode: "t"
    },
    {
      h: "2020–21: the pandemic pause",
      t: `The pandemic years saw the total dip to ${P("153,695", "o")} in 2020 and ${P("152,281", "l")} in 2021.`,
      from: 2020,
      lim: 2021,
      col: "o",
      mode: "t"
    },
    {
      h: "2022–2026: the surge",
      t: `${P("208,962", "c")} in 2024, ${P("253,434", "u")} in 2025 and ${P("307,464", "v")} in 2026. The total is now almost double the pre-pandemic level of 2019.`,
      from: 2022,
      lim: 2026,
      col: "v",
      mode: "t"
    },
    {
      h: "Where do they mainly come from?",
      t: "To compare countries from a shared 2010 baseline, the chart zooms in on 2010–2026. Keep scrolling and the race begins: every line grows year by year.",
      lim: 2026,
      mode: "l",
      yr: 0,
      hl: [],
      note: LINE_NOTE
    },
    {
      h: "2010–2014: China dominates, then dips",
      t: `In 2010 China starts far ahead with ${P("59,490", "c")} students — 71% of the total — before easing to ${P("50,336", "c")} in 2014, while Vietnam sits at ${P("3,181", "v")} and other countries climb to ${P("30,620", "o")}.`,
      lim: 2026,
      mode: "l",
      yr: 4,
      hl: ["c", "o"],
      note: LINE_NOTE
    },
    {
      h: "2015–2019: Vietnam takes off",
      t: `China rebounds to ${P("71,067", "c")} by 2019, while Vietnam surges more than eightfold from ${P("4,451", "v")} in 2015 to ${P("37,426", "v")} in 2019 and Uzbekistan reaches ${P("7,492", "u")}.`,
      lim: 2026,
      mode: "l",
      yr: 9,
      hl: ["v", "u"],
      note: LINE_NOTE
    },
    {
      h: "2020–2023: pandemic pause, then climb",
      t: `China stays flat near ${P("68,065", "c")} in 2023 while Vietnam climbs to ${P("43,361", "v")} and Uzbekistan passes ${P("10,409", "u")}.`,
      lim: 2026,
      mode: "l",
      yr: 13,
      hl: ["v", "u"],
      note: LINE_NOTE
    },
    {
      h: "2024–2025: the gap closes",
      t: `Vietnam leaps from ${P("43,361", "v")} in 2023 to ${P("75,144", "v")} in 2025, almost level with China’s ${P("76,541", "c")}.`,
      lim: 2026,
      mode: "l",
      yr: 15,
      hl: ["c", "v"],
      note: LINE_NOTE
    },
    {
      h: "2026: Vietnam takes the lead",
      t: `Vietnam reaches ${P("96,834", "v")} students and overtakes China’s ${P("78,890", "c")} to become the largest sender.`,
      lim: 2026,
      mode: "l",
      yr: 16,
      hl: ["v", "c"],
      note: LINE_NOTE
    },
    {
      h: "Everyone else is rising too",
      t: `Since 2010, Uzbekistan grew from ${P("427", "u")} to ${P("20,876", "u")}, and all other countries combined — led in 2026 by Nepal (${P("20,118", "l")}), Mongolia (${P("17,189", "o")}) and Myanmar (${P("11,372", "v")}) — rose from ${P("22,006", "o")} to ${P("110,864", "o")}. Click “Others” to see the full 2026 breakdown.`,
      lim: 2026,
      mode: "l",
      yr: 16,
      hl: ["u", "o"],
      note: LINE_NOTE
    }
  ];

  // Section 2: 100-student class, maps & bar chart steps
  const S = [
    {
      h: "92 in 100 come from Asia",
      t: `In 2026, ${K("u", "92")} of every 100 students came from ${K("u", "Asia")} (283,138). ${K("v", "Europe")} sent about 5 (14,065), and ${K("l", "Africa, the Americas and Oceania")} together fewer than 4 (10,261).`,
      ppl: 1,
      a: [["u", 92], ["v", 5], ["l", 3]],
      lg: [["u", "Asia"], ["v", "Europe"], ["l", "Rest of the world"]]
    },
    {
      h: "2010: one country dominated",
      t: `${K("c", "71")} of every 100 students were ${K("c", "Chinese")} (59,490 of 83,842). ${K("v", "Vietnam")} accounted for just 2 in 100 (1,919) — fewer than ${K("l", "Mongolia")}’s 4 in 100 (3,335).`,
      a: [["c", 71], ["v", 2], ["u", 1], ["l", 4], ["o", 22]],
      lg: NAT
    },
    {
      h: "2025: Vietnam nearly catches China",
      t: `Since 2010, ${K("v", "Vietnam")} multiplied 39-fold to 75,144 students while ${K("c", "China")} grew 29% to 76,541. Each country now accounts for about ${K("v", "30")} in 100.`,
      a: [["c", 30], ["v", 30], ["u", 6], ["l", 6], ["o", 28]],
      lg: NAT
    },
    {
      h: "2026: Vietnam takes the lead",
      t: `Official April 2026 figures put ${K("v", "Vietnam")} first with 96,834 students (31.5%), ahead of ${K("c", "China")} at 78,890 (25.7%), ${K("u", "Uzbekistan")} at 20,876 (6.8%) and ${K("l", "Nepal")} at 20,118 (6.5%), overtaking Mongolia (17,189).`,
      a: [["v", 31], ["c", 26], ["u", 7], ["l", 7], ["o", 29]],
      lg: [["v", "Vietnam"], ["c", "China"], ["u", "Uzbekistan"], ["l", "Nepal"], ["o", "Others"]]
    },
    {
      h: "China",
      t: `Same headline numbers, very different journeys. Of every 100 Chinese students in 2026, ${K("o", "37")} were in graduate school (28,896) and fewer than 6 in language courses (4,339).`,
      flag: "cn",
      a: [["l", 5], ["c", 53], ["o", 37], ["n", 5]],
      lg: PRG
    },
    {
      h: "Vietnam",
      t: `Among Vietnamese students in 2026, ${K("l", "39")} in 100 were in language courses (37,424) and 12 in graduate school (11,839), while ${K("c", "48")} in 100 were undergraduates.`,
      flag: "vn",
      a: [["l", 39], ["c", 48], ["o", 12], ["n", 1]],
      lg: PRG
    },
    {
      h: "Nepal",
      t: `In 2026, ${K("c", "87")} of every 100 Nepalese students (17,383 of 20,118) were in undergraduate programs and only 3 in language courses.`,
      flag: "np",
      a: [["l", 3], ["c", 87], ["o", 10]],
      lg: PRG.slice(0, 3)
    },
    {
      h: "Where do they <mark>come from?</mark>",
      t: "Beyond the top sender nations, students arrive in Korea from 191 countries and territories across every continent.",
      hero: true,
      wide: true,
      worldHero: true,
      lg: []
    },
    {
      h: "From 191 countries to Korea",
      t: "International students arrive in Korea from 191 countries and territories across every continent. Drag the Earth to rotate the globe, and click any country to see how many students come from there.",
      side: "right",
      globe: true,
      lg: []
    },
    {
      h: "73 in 100 are in degree programs",
      t: `Across all 191 countries in 2026, ${K("c", "73")} of every 100 international students are pursuing a degree (${K("c", "51")} bachelor’s, ${K("o", "17")} master’s, and ${K("u", "5")} doctorate — 223,191 of 307,464). Language courses account for 63,270 and other training for 21,003.`,
      title: "What do they study?",
      cap: "All international students (307,464 across 191 countries)",
      a: [["c", 51], ["o", 17], ["u", 5], ["l", 20], ["n", 7]],
      lg: [
        ["c", "Bachelor’s"],
        ["o", "Master’s"],
        ["u", "Doctorate"],
        ["l", "Language course"],
        ["n", "Other training"]
      ]
    },
    {
      h: "Bachelor’s up 30%, doctorates down 8%",
      t: "One year of growth did not lift all programs. Undergraduate enrollment grew by 30%, while the number of doctoral students fell.",
      bars: {
        max: 140,
        base: 100,
        title: "Enrollment overview in one year",
        cap: "April 2025 to April 2026",
        rows: [
          ["Other training", 136, "o", "+36%", "D-2-6 / D-2-8 / D-4 visas · 15,480 → 21,003 students · Exchange, visiting & short-term programs"],
          ["Bachelor’s", 130, "c", "+30%", "D-2-2 / D-2-1 visas · 120,150 → 155,778 students · Undergraduate & junior college degrees"],
          ["Master’s", 124, "u", "+24%", "D-2-3 visa · 41,278 → 51,106 students · Master’s degree programs"],
          ["Language", 108, "l", "+8%", "D-4-1 visa · 58,764 → 63,270 students · Korean language courses"],
          ["Doctorate", 92, "v", "−8%", "D-2-4 visa · 17,762 → 16,307 students · Doctoral (Ph.D.) programs"]
        ]
      },
      lg: []
    },
    {
      h: "94 in 100 pay their own way",
      t: `${K("u", "94")} of every 100 students in 2026 (289,988) were self-funded. Only about 4 in 100 (12,688) held a government, university or home-country scholarship.`,
      a: [["u", 94], ["l", 6]],
      lg: [["u", "Self-funded"], ["l", "Scholarship or other"]]
    },
    {
      h: "A majority are women",
      t: `${K("v", "55")} of every 100 students are women (170,352 vs 137,112 men) — virtually the same share as in 2010 (55%), after peaking just above 60% in 2022–2023.`,
      a: [["v", 55], ["c", 45]],
      lg: GEN
    },
    {
      h: "In Seoul, 69 in 100 are women",
      t: `Seoul hosts 96,078 international students, and ${K("v", "69")} of every 100 are women (66,100).`,
      illust: "seoul",
      a: [["v", 69], ["c", 31]],
      lg: GEN
    },
    {
      h: "In Chungbuk, the balance flips",
      t: `In North Chungcheong province, ${K("c", "60")} of every 100 students are men (8,739 of 14,454). Gyeongbuk is similar at 55%.`,
      illust: "chungbuk",
      a: [["v", 40], ["c", 60]],
      lg: GEN
    },
    {
      h: "Students by gender",
      t: `${K("v", "Women")} outnumber ${K("c", "men")} in Seoul (69%), Incheon (58%) and Daegu (57%), while they are a minority in Chungbuk (40%), Jeonnam (42%) and Ulsan (44%).`,
      map: "women",
      lg: []
    },
    {
      h: "Seoul is no longer the only destination",
      t: `In 2010, 40% of international students studied in Seoul (33,406 of 83,842); in 2026 it is 31%. ${K("u", "47")} in 100 now study outside the capital region (Seoul, Incheon, Gyeonggi), up from 45.8% in 2025.`,
      side: "left",
      map: "dots",
      lg: []
    },
    {
      h: "All 389 host campuses",
      t: "Every higher-education institution in Korea hosting international students in 2026 — 389 campuses and 307,464 students in total. Drag or slide horizontally across the graph to explore from #1 Hanyang all the way to #389, switch views, or search any campus.",
      univ: true,
      lg: []
    },
    {
      h: "From “how many” to <mark>“how well”</mark>",
      t: "In September 2026 the Ministry of Education shifted its focus from attracting as many students as possible to educating them as skilled talent. Closer monitoring of overstays and dropouts had already reduced dropout rates.",
      hero: true,
      satHero: true,
      wide: true,
      lg: []
    },
    {
      h: "1,875 of 2,500 want to stay in Seoul",
      t: `In the 2025 Seoul Survey of 2,500 foreign residents, ${K("u", "1,875")} (75.0%) plan to keep living in Seoul — up 19 percentage points from 56% a year earlier — and ${K("c", "2,045")} (81.8%) would recommend living in Korea.`,
      title: "How do foreign residents feel in Seoul?",
      cap: "2025 Seoul Survey · 2,500 foreign residents · each icon is 25 residents",
      scale: 25,
      side: "left",
      sidePie: {
        max: 2500,
        item: ["Recommend living in Korea", 2045, "c", "2,045", "81.8%", "Would recommend living in Korea"]
      },
      a: [["u", 75], ["n", 25]],
      lg: [
        ["u", "Plan to stay"],
        ["n", "Uncertain or leaving"]
      ]
    },
    {
      h: "High satisfaction with Seoul life",
      t: `In the 2025 Seoul Survey of 2,500 foreign residents, overall quality of life rose to ${K("u", "7.62")} out of 10 — led by education (${K("c", "7.86")}), welfare (${K("o", "7.69")}) and safety (${K("l", "7.60")}).`,
      side: "right",
      bars: {
        max: 10,
        scaleTrack: true,
        title: "Quality of life satisfaction",
        cap: "2025 Seoul Survey · 10-point scale",
        rows: [
          ["Overall", 7.62, "u", "7.62 / 10", "Overall quality of life"],
          ["Education", 7.86, "c", "7.86 / 10", "Educational environment"],
          ["Welfare", 7.69, "o", "7.69 / 10", "Social welfare & services"],
          ["Safety", 7.60, "l", "7.60 / 10", "Everyday urban safety"]
        ]
      },
      lg: []
    },
    {
      h: "Everyday hurdles remain",
      t: `Yet out of the 2,500 residents surveyed, ${K("v", "31.3%")} still cite difficulties with public administration, ${K("l", "31.1%")} with economic opportunities, and ${K("m", "31.0%")} with childcare and education.`,
      title: "Everyday difficulties",
      cap: "2025 Seoul Survey · share of 2,500 foreign residents · each icon is ~25 residents",
      side: "left",
      walkIn: true,
      hurdleProps: true,
      colorVals: true,
      customVals: ["~783 (31.3%)", "~778 (31.1%)", "775 (31.0%)"],
      subDescs: [
        "Difficulty with public admin offices",
        "Difficulty with economic opportunities",
        "Difficulty with childcare and education"
      ],
      a: [["v", 31], ["l", 31], ["m", 31]],
      lg: [
        ["v", "Admin hurdles"],
        ["l", "Job hurdles"],
        ["m", "Childcare&nbsp;&amp;<br>education"]
      ]
    },
    {
      h: "Connected, yet less rooted locally",
      t: `Neighborhood ties slipped across every measure — helping neighbors fell to 41.1% (from 45.4%), knowing neighbors to 40.5%, local issues to 39.0% and neighborhood events to 38.1%. Among the ${K("o", "77.8%")} of the 2,500 surveyed residents who join regular gatherings, most (${K("v", "31.6%")}) stay closest to friends from home.`,
      side: "right",
      pie: {
        title: "Where community happens",
        cap: "2025 Seoul Survey",
        slices: [
          ["Home friends", 31.6, "v", "Friends from home country", "Social gatherings with friends and peers from their home country"],
          ["Hobby clubs", 21.1, "c", "Sports, arts & hobbies", "Sports, arts, language exchange and other hobby-related events"],
          ["Volunteering", 21.0, "u", "Local service", "Community service and local volunteer activities"],
          ["Religious groups", 18.6, "l", "Faith gatherings", "Churches, temples, mosques and faith-based gatherings"],
          ["Other", 7.7, "o", "Other groups", "Other regular community and social groups"]
        ]
      },
      lg: []
    },
    {
      h: `Every <svg class="inline-person" viewBox="0 0 24 40" role="img" aria-label="person icon">${MINI_PERSON_SHAPES}</svg> is a real person`,
      t: "Behind each icon is someone learning a language, finding a room, working part-time and building a life far from home.",
      scene: "walkways",
      alive: true,
      wide: true,
      a: [["v", 31], ["c", 26], ["u", 7], ["l", 7], ["o", 29]],
      lg: []
    }
  ];

  // All 389 Korean higher-education institutions hosting international students (April 2026, KEDI)
  // [engName, korName, regionIdx, typeIdx, total, ug, ma, phd, lang, oth]
  const UNIV_REGIONS = [
    "Seoul", "Gyeonggi", "Incheon", "Busan", "Daegu", "Daejeon", "Gwangju",
    "Ulsan", "Sejong", "Gangwon", "Chungbuk", "Chungnam", "Jeonbuk",
    "Jeonnam", "Gyeongbuk", "Gyeongnam", "Jeju"
  ];

  const UNIV_TYPES = ["4-Year University", "Junior College", "Graduate School", "Cyber & Polytechnic"];

  const UNIV = [["Hanyang University", "한양대학교", 0, 0, 9693, 4398, 2012, 669, 1526, 1088], ["Sungkyunkwan University", "성균관대학교", 0, 0, 9267, 2431, 1056, 357, 695, 4728], ["Gachon University", "가천대학교", 1, 0, 7413, 4232, 1387, 333, 1398, 63], ["Korea University", "고려대학교", 0, 0, 7188, 4271, 966, 213, 882, 856], ["Yonsei University", "연세대학교", 0, 0, 6991, 2738, 1264, 359, 1724, 906], ["Chung-Ang University", "중앙대학교", 0, 0, 6699, 2890, 750, 216, 2305, 538], ["Kyung Hee University", "경희대학교", 0, 0, 6000, 2433, 2102, 295, 611, 559], ["Seojeong University", "서정대학교", 1, 1, 5775, 5193, 0, 0, 579, 3], ["Dongguk University", "동국대학교", 0, 0, 5249, 2242, 1072, 192, 1544, 199], ["Sejong University", "세종대학교", 0, 0, 5136, 1945, 1577, 538, 879, 197], ["Cheongju University", "청주대학교", 10, 0, 4107, 1502, 2288, 204, 107, 6], ["Keimyung University", "계명대학교", 4, 0, 4083, 1975, 440, 83, 1385, 200], ["Hankuk Univ. of Foreign Studies", "한국외국어대학교", 0, 0, 3903, 2331, 757, 145, 299, 371], ["Konkuk University", "건국대학교", 0, 0, 3718, 2530, 292, 64, 562, 270], ["Jeonbuk National University", "전북대학교", 12, 0, 3622, 853, 491, 367, 321, 1590], ["Sun Moon University", "선문대학교", 11, 0, 3615, 1615, 506, 23, 1463, 8], ["Ewha Womans University", "이화여자대학교", 0, 0, 3444, 1607, 820, 132, 530, 355], ["Sogang University", "서강대학교", 0, 0, 3315, 1177, 655, 48, 1169, 266], ["Daeshin University", "대신대학교", 14, 0, 3202, 2811, 285, 1, 105, 0], ["Ajou University", "아주대학교", 1, 0, 3200, 1183, 488, 47, 1351, 131], ["Woosong University", "우송대학교", 5, 0, 3165, 2048, 405, 168, 186, 358], ["Kyungsung University", "경성대학교", 3, 0, 3160, 1936, 729, 23, 355, 117], ["Soongsil University", "숭실대학교", 0, 0, 3009, 1629, 626, 33, 597, 124], ["Myongji University", "명지대학교", 1, 0, 2921, 1481, 209, 279, 746, 206], ["Kangwon National University", "강원대학교", 9, 0, 2907, 1695, 487, 391, 200, 134], ["Shinhan University", "신한대학교", 1, 0, 2772, 1325, 825, 295, 283, 44], ["Catholic Univ. of Korea", "가톨릭대학교", 1, 0, 2665, 1058, 381, 175, 975, 76], ["Inha University", "인하대학교", 2, 0, 2658, 1085, 601, 86, 576, 310], ["Yeungnam University", "영남대학교", 14, 0, 2626, 1020, 566, 344, 617, 79], ["Joongbu University", "중부대학교", 11, 0, 2599, 771, 1253, 408, 159, 8], ["Kookmin University", "국민대학교", 0, 0, 2584, 1242, 570, 367, 261, 144], ["Dong-A University", "동아대학교", 3, 0, 2533, 857, 281, 119, 1189, 87], ["Seoul National University", "서울대학교", 0, 0, 2435, 200, 637, 316, 824, 458], ["Daegu University", "대구대학교", 14, 0, 2399, 1574, 514, 60, 180, 71], ["Dongshin University", "동신대학교", 13, 0, 2397, 1184, 684, 297, 228, 4], ["Kyungpook National University", "경북대학교", 4, 0, 2342, 743, 377, 231, 776, 215], ["Daegu Catholic University", "대구가톨릭대학교", 14, 0, 2326, 1229, 495, 184, 398, 20], ["Calvin University", "칼빈대학교", 1, 0, 2202, 2115, 83, 4, 0, 0], ["Hongik University", "홍익대학교", 0, 0, 2154, 978, 530, 119, 514, 13], ["Namseoul University", "남서울대학교", 11, 0, 2123, 839, 533, 127, 500, 124], ["Busan Univ. of Foreign Studies", "부산외국어대학교", 3, 0, 2099, 1070, 510, 49, 322, 148], ["Woosuk University", "우석대학교", 12, 0, 2095, 961, 720, 125, 118, 171], ["Daegu Haany University", "대구한의대학교", 14, 0, 2060, 1892, 73, 3, 92, 0], ["Shin Ansan University", "신안산대학교", 1, 1, 2047, 1843, 0, 0, 204, 0], ["Hannam University", "한남대학교", 5, 0, 2042, 609, 218, 32, 1150, 33], ["Tongmyong University", "동명대학교", 3, 0, 2020, 1380, 500, 63, 63, 14], ["Jangan University", "장안대학교", 1, 1, 2009, 1802, 0, 0, 207, 0], ["Kyungdong University", "경동대학교", 9, 0, 2007, 1491, 225, 0, 250, 41], ["Baekseok University", "백석대학교", 11, 0, 1918, 470, 1074, 109, 233, 32], ["Pusan National University", "부산대학교", 3, 0, 1904, 649, 396, 209, 419, 231], ["Silla University", "신라대학교", 3, 0, 1876, 1048, 230, 162, 419, 17], ["Seokyeong University", "서경대학교", 0, 0, 1863, 886, 276, 107, 594, 0], ["Mokwon University", "목원대학교", 5, 0, 1850, 790, 242, 229, 548, 41], ["Youngsan University", "영산대학교", 3, 0, 1812, 923, 425, 73, 384, 7], ["Chungbuk National University", "충북대학교", 10, 0, 1791, 478, 507, 153, 424, 229], ["Dongseo University", "동서대학교", 3, 0, 1747, 486, 167, 43, 480, 571], ["Pukyong National University", "국립부경대학교", 3, 0, 1744, 752, 245, 243, 432, 72], ["Chonnam National University", "전남대학교", 6, 0, 1709, 392, 326, 269, 255, 467], ["Sungshin Women's University", "성신여자대학교", 0, 0, 1701, 383, 108, 64, 977, 169], ["Kyungwoon University", "경운대학교", 14, 0, 1697, 942, 656, 14, 77, 8], ["Hansung University", "한성대학교", 0, 0, 1683, 373, 959, 28, 306, 17], ["Seoyeong University", "서영대학교", 6, 1, 1679, 1480, 0, 0, 199, 0], ["Honam University", "호남대학교", 6, 0, 1643, 684, 450, 77, 410, 22], ["SeoulTech", "서울과학기술대학교", 0, 0, 1577, 799, 226, 54, 354, 144], ["Yewon Arts University", "예원예술대학교", 12, 0, 1534, 1107, 312, 4, 111, 0], ["Dankook University", "단국대학교", 1, 0, 1519, 806, 204, 180, 148, 181], ["Dong-Eui University", "동의대학교", 3, 0, 1513, 711, 623, 77, 10, 92], ["Seoul Women's University", "서울여자대학교", 0, 0, 1457, 1095, 21, 3, 298, 40], ["Kyungil University", "경일대학교", 14, 0, 1452, 645, 227, 146, 434, 0], ["Kyonggi University", "경기대학교", 1, 0, 1412, 548, 177, 114, 496, 77], ["Sookmyung Women's University", "숙명여자대학교", 0, 0, 1409, 500, 128, 57, 593, 131], ["Daejeon Inst. of Science & Tech", "대전과학기술대학교", 5, 1, 1354, 1222, 0, 0, 132, 0], ["Inje University", "인제대학교", 15, 0, 1340, 408, 99, 44, 786, 3], ["Kyungmin University", "경민대학교", 1, 1, 1336, 873, 0, 0, 463, 0], ["Hyejeon College", "혜전대학교", 11, 1, 1327, 1031, 0, 0, 296, 0], ["Daewon University College", "대원대학교", 10, 1, 1325, 1165, 0, 0, 148, 12], ["Pai Chai University", "배재대학교", 5, 0, 1321, 450, 105, 91, 511, 164], ["Yeungjin University", "영진전문대학교", 4, 1, 1298, 741, 0, 0, 557, 0], ["Seoul Christian University", "서울기독대학교", 0, 0, 1283, 1213, 47, 23, 0, 0], ["KAIST", "한국과학기술원", 5, 0, 1280, 384, 305, 360, 0, 231], ["Seowon University", "서원대학교", 10, 0, 1269, 1216, 26, 0, 27, 0], ["Hoseo University", "호서대학교", 11, 0, 1268, 370, 444, 253, 180, 21], ["Daekyeung University", "대경대학교", 14, 1, 1247, 843, 0, 0, 396, 8], ["Kunjang University College", "군장대학교", 12, 1, 1223, 1035, 0, 0, 188, 0], ["Chungnam National University", "충남대학교", 5, 0, 1205, 372, 234, 160, 352, 87], ["Wonkwang University", "원광대학교", 12, 0, 1164, 269, 590, 68, 217, 20], ["Kwangwoon University", "광운대학교", 0, 0, 1147, 685, 63, 54, 311, 34], ["Chungbuk Health & Science Univ.", "충북보건과학대학교", 10, 1, 1146, 969, 0, 0, 177, 0], ["Kyungnam College of Info & Tech", "경남정보대학교", 3, 1, 1059, 610, 0, 0, 382, 67], ["Kyungbok University", "경복대학교", 1, 1, 1022, 571, 0, 0, 451, 0], ["Daejin University", "대진대학교", 1, 0, 1017, 898, 84, 32, 0, 3], ["University of Seoul", "서울시립대학교", 0, 0, 998, 303, 232, 24, 278, 161], ["Tongwon University", "동원대학교", 1, 1, 985, 692, 0, 0, 293, 0], ["Vision College of Jeonju", "전주비전대학교", 12, 1, 976, 564, 0, 0, 412, 0], ["Gimcheon University", "김천대학교", 14, 0, 969, 261, 89, 12, 607, 0], ["Dong-Eui Inst. of Technology", "동의과학대학교", 3, 1, 952, 887, 0, 0, 61, 4], ["Busan Inst. of Science & Tech", "부산과학기술대학교", 3, 1, 932, 478, 0, 0, 454, 0], ["Far East University", "극동대학교", 10, 0, 932, 886, 17, 8, 18, 3], ["Chungwoon University", "청운대학교", 11, 0, 916, 374, 397, 1, 144, 0], ["Jungwon University", "중원대학교", 10, 0, 915, 633, 243, 39, 0, 0], ["Gangneung Yeongdong Univ.", "강릉영동대학교", 9, 1, 903, 784, 0, 0, 119, 0], ["Chung Cheong University", "충청대학교", 10, 1, 862, 744, 0, 0, 116, 2], ["Gangseo University", "강서대학교", 0, 0, 861, 752, 73, 7, 29, 0], ["Soonchunhyang University", "순천향대학교", 11, 0, 844, 540, 91, 100, 40, 73], ["Duksung Women's University", "덕성여자대학교", 0, 0, 801, 177, 59, 3, 520, 42], ["Konyang University", "건양대학교", 11, 0, 797, 299, 156, 11, 305, 26], ["Kimpo University", "김포대학교", 1, 1, 792, 695, 0, 0, 97, 0], ["Semyung University", "세명대학교", 10, 0, 786, 442, 49, 86, 208, 1], ["Baekseok Culture University", "백석문화대학교", 11, 1, 781, 240, 0, 0, 541, 0], ["Pyeongtaek University", "평택대학교", 1, 0, 766, 120, 76, 10, 545, 15], ["Seoul Theological University", "서울신학대학교", 1, 0, 765, 264, 15, 10, 476, 0], ["Howon University", "호원대학교", 12, 0, 764, 724, 2, 0, 38, 0], ["Naju University", "나주대학교", 13, 1, 751, 568, 0, 0, 177, 6], ["Kunsan National University", "국립군산대학교", 12, 0, 750, 319, 88, 223, 52, 68], ["Sahmyook University", "삼육대학교", 0, 0, 748, 506, 55, 66, 69, 52], ["Bucheon University", "부천대학교", 1, 1, 743, 212, 0, 0, 519, 12], ["Dongyang University", "동양대학교", 14, 0, 743, 578, 18, 7, 140, 0], ["Seoul Hanyoung University", "서울한영대학교", 0, 0, 716, 597, 68, 32, 19, 0], ["Gyeongsang National University", "경상국립대학교", 15, 0, 713, 129, 201, 118, 119, 146], ["Catholic Univ. of Pusan", "부산가톨릭대학교", 3, 0, 707, 498, 77, 2, 130, 0], ["Gwangju University", "광주대학교", 6, 0, 668, 356, 31, 13, 236, 32], ["Incheon National University", "인천대학교", 2, 0, 656, 241, 65, 70, 137, 143], ["Anyang University", "안양대학교", 1, 0, 638, 243, 213, 38, 135, 9], ["Dongnam Health University", "동남보건대학교", 1, 1, 627, 107, 0, 0, 496, 24], ["Songwon University", "송원대학교", 6, 0, 621, 191, 145, 0, 285, 0], ["Kwangju Women's University", "광주여자대학교", 6, 0, 617, 530, 86, 0, 0, 1], ["Ulsan College", "울산과학대학교", 7, 1, 613, 384, 0, 0, 227, 2], ["Ajou Motor College", "아주자동차대학교", 11, 1, 601, 496, 0, 0, 98, 7], ["Hanseo University", "한서대학교", 11, 0, 594, 136, 88, 52, 311, 7], ["Korea Nazarene University", "나사렛대학교", 11, 0, 591, 212, 55, 6, 318, 0], ["Masan University", "마산대학교", 15, 1, 585, 328, 0, 0, 256, 1], ["Kyungnam University", "경남대학교", 15, 0, 572, 345, 126, 43, 26, 32], ["Jeju National University", "제주대학교", 16, 0, 565, 146, 135, 102, 163, 19], ["Seoul Jangsin University", "서울장신대학교", 1, 0, 549, 492, 33, 24, 0, 0], ["Sungkyul University", "성결대학교", 1, 0, 548, 52, 298, 10, 186, 2], ["Gyeonggi Univ. of Science & Tech", "경기과학기술대학교", 1, 1, 526, 213, 0, 0, 277, 36], ["Hanbat National University", "국립한밭대학교", 5, 0, 522, 75, 136, 11, 241, 59], ["Singyeongju University", "신경주대학교", 14, 0, 519, 149, 322, 0, 48, 0], ["Sunchon National University", "국립순천대학교", 13, 0, 510, 171, 156, 53, 130, 0], ["Kongju National University", "국립공주대학교", 11, 0, 508, 116, 103, 43, 204, 42], ["Tech University of Korea", "한국공학대학교", 1, 0, 503, 243, 20, 10, 228, 2], ["Changshin University", "창신대학교", 15, 0, 502, 332, 90, 29, 42, 9], ["Changwon National University", "국립창원대학교", 15, 0, 473, 173, 77, 88, 106, 29], ["Korea National Open University", "한국방송통신대학교", 0, 3, 469, 446, 23, 0, 0, 0], ["Jeonju University", "전주대학교", 12, 0, 468, 340, 59, 33, 36, 0], ["Kangnam University", "강남대학교", 1, 0, 464, 236, 43, 9, 158, 18], ["Hosan University", "호산대학교", 14, 1, 461, 429, 0, 0, 30, 2], ["Chosun University", "조선대학교", 6, 0, 460, 253, 68, 64, 49, 26], ["Sudo International Graduate Univ.", "수도국제대학원대학교", 0, 2, 458, 0, 359, 99, 0, 0], ["Jeonju Kijeon College", "전주기전대학", 12, 1, 452, 350, 0, 0, 102, 0], ["Jeju Tourism University", "제주관광대학교", 16, 1, 439, 324, 0, 0, 83, 32], ["Daeduk University", "대덕대학교", 5, 1, 438, 438, 0, 0, 0, 0], ["Yong-In Arts & Science Univ.", "용인예술과학대학교", 1, 1, 438, 214, 0, 0, 224, 0], ["UST (Univ. of Science & Tech)", "과학기술연합대학원대학교", 5, 2, 431, 0, 82, 349, 0, 0], ["Suncheon Jeil College", "순천제일대학교", 13, 1, 429, 205, 0, 0, 207, 17], ["Dongduk Women's University", "동덕여자대학교", 0, 0, 426, 99, 275, 34, 0, 18], ["Myongji College", "명지전문대학", 0, 1, 421, 81, 0, 0, 340, 0], ["Daejeon University", "대전대학교", 5, 0, 412, 231, 42, 6, 85, 48], ["Kyung-In Women's University", "경인여자대학교", 2, 1, 412, 283, 0, 0, 116, 13], ["Sangmyung University", "상명대학교", 0, 0, 401, 136, 73, 126, 20, 46], ["Osan University", "오산대학교", 1, 1, 399, 224, 0, 0, 88, 87], ["University of Ulsan", "울산대학교", 7, 0, 398, 82, 97, 97, 20, 102], ["aSSIST University", "서울과학종합대학원대학교", 0, 2, 395, 0, 209, 166, 20, 0], ["Cyber HUFS", "사이버한국외국어대학교", 0, 3, 389, 368, 21, 0, 0, 0], ["Shinsung University", "신성대학교", 11, 1, 386, 386, 0, 0, 0, 0], ["Gangneung-Wonju Nat'l Univ.", "국립강릉원주대학교", 9, 0, 378, 148, 42, 33, 150, 5], ["Ansan University", "안산대학교", 1, 1, 377, 229, 0, 0, 148, 0], ["Int'l Graduate School of English", "국제언어대학원대학교", 0, 2, 377, 0, 317, 32, 21, 7], ["Sungkonghoe University", "성공회대학교", 0, 0, 377, 251, 66, 6, 37, 17], ["Korea Aerospace University", "한국항공대학교", 1, 0, 357, 238, 50, 46, 0, 23], ["Halla University", "한라대학교", 9, 0, 353, 315, 9, 0, 0, 29], ["Daegu Arts University", "대구예술대학교", 14, 0, 347, 267, 0, 0, 80, 0], ["Yeonsung University", "연성대학교", 1, 1, 342, 63, 0, 0, 209, 70], ["Yeungnam University College", "영남이공대학교", 4, 1, 338, 216, 0, 0, 122, 0], ["Keimyung College University", "계명문화대학교", 4, 1, 331, 172, 0, 0, 129, 30], ["Cheongam College", "청암대학교", 13, 1, 330, 274, 0, 0, 56, 0], ["Mokpo Science University", "목포과학대학교", 13, 1, 330, 284, 0, 0, 46, 0], ["Hyupsung University", "협성대학교", 1, 0, 329, 166, 0, 2, 161, 0], ["Induk University", "인덕대학교", 0, 1, 327, 195, 0, 0, 52, 80], ["Yeoju Institute of Technology", "여주대학교", 1, 1, 323, 30, 0, 0, 293, 0], ["Chugye Univ. for the Arts", "추계예술대학교", 0, 0, 313, 134, 71, 108, 0, 0], ["Sangji University", "상지대학교", 9, 0, 313, 245, 50, 18, 0, 0], ["Hanil University", "한일장신대학교", 12, 0, 306, 151, 21, 0, 134, 0], ["JEI University", "재능대학교", 2, 1, 302, 205, 0, 0, 97, 0], ["Koje College", "거제대학교", 15, 1, 302, 134, 0, 0, 168, 0], ["Taegu Science University", "대구과학대학교", 4, 1, 299, 211, 0, 0, 88, 0], ["UNIST", "울산과학기술원", 7, 0, 291, 78, 49, 126, 0, 38], ["Handong Global University", "한동대학교", 14, 0, 290, 168, 62, 5, 0, 55], ["Nambu University", "남부대학교", 6, 0, 285, 101, 81, 5, 79, 19], ["Mokpo National University", "국립목포대학교", 13, 0, 283, 90, 117, 21, 22, 33], ["Korea Maritime & Ocean Univ.", "국립한국해양대학교", 3, 0, 277, 102, 61, 29, 62, 23], ["Gangdong College", "강동대학교", 10, 1, 274, 171, 0, 0, 103, 0], ["Chosun College of Science & Tech", "조선이공대학교", 6, 1, 271, 178, 0, 0, 86, 7], ["KDI School of Public Policy", "한국개발연구원국제정책대학원대학교", 8, 2, 271, 0, 256, 12, 0, 3], ["Jeonbuk Science College", "전북과학대학교", 12, 1, 270, 78, 0, 0, 192, 0], ["Gumi University", "구미대학교", 14, 1, 269, 139, 0, 0, 130, 0], ["Sehan University", "세한대학교", 13, 0, 269, 48, 4, 217, 0, 0], ["Dongkang College", "동강대학교", 6, 1, 261, 157, 0, 0, 91, 13], ["Gimhae College", "김해대학교", 15, 1, 255, 109, 0, 0, 146, 0], ["Sahmyook Health University", "삼육보건대학교", 0, 1, 254, 108, 0, 0, 146, 0], ["Hanyang Cyber University", "한양사이버대학교", 0, 3, 253, 102, 17, 5, 0, 129], ["Sejong Cyber University", "세종사이버대학교", 0, 3, 252, 240, 12, 0, 0, 0], ["Daelim University College", "대림대학교", 1, 1, 251, 251, 0, 0, 0, 0], ["Seoul Media Inst. of Technology", "서울미디어대학원대학교", 0, 2, 248, 0, 248, 0, 0, 0], ["Kyung Hee Cyber University", "경희사이버대학교", 0, 3, 242, 225, 17, 0, 0, 0], ["ACTS University", "아신대학교", 1, 0, 241, 150, 35, 18, 38, 0], ["Seoil University", "서일대학교", 0, 1, 239, 203, 0, 0, 36, 0], ["Chodang University", "초당대학교", 13, 0, 238, 182, 19, 1, 26, 10], ["Hankyong National University", "한경국립대학교", 1, 0, 236, 152, 6, 9, 69, 0], ["CHA University", "차의과학대학교", 1, 0, 228, 108, 8, 15, 97, 0], ["Korea Cyber University", "고려사이버대학교", 0, 3, 224, 218, 4, 2, 0, 0], ["Hallym University", "한림대학교", 9, 0, 221, 128, 22, 18, 0, 53], ["Catholic Kwandong University", "가톨릭관동대학교", 9, 0, 218, 67, 11, 1, 135, 4], ["Seoul Univ. of Foreign Studies", "서울외국어대학원대학교", 0, 2, 216, 0, 32, 184, 0, 0], ["Dongwon Inst. of Science & Tech", "동원과학기술대학교", 15, 1, 204, 204, 0, 0, 0, 0], ["Reformed Graduate University", "개신대학원대학교", 0, 2, 201, 0, 27, 174, 0, 0], ["Cheju Halla University", "제주한라대학교", 16, 1, 200, 155, 0, 0, 16, 29], ["Jeju International University", "제주국제대학교", 16, 0, 200, 150, 46, 0, 4, 0], ["Woongji Accounting & Tax College", "웅지세무대학교", 1, 1, 194, 123, 0, 0, 71, 0], ["Songho University", "송호대학교", 9, 1, 190, 163, 0, 0, 27, 0], ["Songgok University", "송곡대학교", 9, 1, 188, 141, 0, 0, 47, 0], ["Chungbuk Provincial College", "충북도립대학교", 10, 1, 186, 163, 0, 0, 23, 0], ["KOREATECH", "한국기술교육대학교", 11, 0, 184, 94, 39, 9, 15, 27], ["Eulji University", "을지대학교", 5, 0, 183, 118, 48, 13, 0, 4], ["GIST", "광주과학기술원", 6, 0, 183, 43, 26, 92, 0, 22], ["Seoul Graduate School of Social Work", "서울사회복지대학원대학교", 0, 2, 183, 0, 166, 0, 17, 0], ["Onseok University", "온석대학원대학교", 1, 2, 175, 0, 111, 52, 12, 0], ["Choonhae College of Health Sciences", "춘해보건대학교", 7, 1, 174, 43, 0, 0, 131, 0], ["Chunnam Techno University", "전남과학대학교", 13, 1, 174, 123, 0, 0, 51, 0], ["POSTECH", "포항공과대학교", 14, 0, 166, 0, 28, 50, 0, 88], ["Hanshin University", "한신대학교", 1, 0, 160, 110, 2, 1, 47, 0], ["Hansei University", "한세대학교", 1, 0, 159, 7, 50, 97, 0, 5], ["Uiduk University", "위덕대학교", 14, 0, 155, 51, 16, 8, 79, 1], ["Global Cyber University", "글로벌사이버대학교", 11, 3, 154, 153, 1, 0, 0, 0], ["Korea Nat'l Univ. of Transportation", "국립한국교통대학교", 10, 0, 152, 50, 31, 12, 30, 29], ["Kwangshin University", "광신대학교", 6, 0, 152, 74, 15, 1, 62, 0], ["Sunlin University", "선린대학교", 14, 1, 152, 57, 0, 0, 95, 0], ["Mokpo Nat'l Maritime Univ.", "국립목포해양대학교", 13, 0, 149, 8, 5, 3, 133, 0], ["Kumoh Nat'l Inst. of Technology", "국립금오공과대학교", 14, 0, 145, 17, 47, 40, 34, 7], ["Pohang College", "포항대학교", 14, 1, 143, 49, 0, 0, 94, 0], ["Yemyung Graduate University", "예명대학원대학교", 0, 2, 139, 0, 103, 36, 0, 0], ["Kosin University", "고신대학교", 3, 0, 138, 48, 16, 1, 68, 5], ["Dongbang Culture University", "동방문화대학원대학교", 0, 2, 128, 0, 46, 82, 0, 0], ["Yong In University", "용인대학교", 1, 0, 126, 75, 8, 6, 34, 3], ["Academy of Korean Studies", "한국학대학원", 1, 2, 124, 0, 93, 30, 0, 1], ["Gyeongkuk National University", "국립경국대학교", 14, 0, 123, 34, 35, 18, 34, 2], ["Catholic Sangji College", "가톨릭상지대학교", 14, 1, 121, 115, 0, 0, 0, 6], ["Kyungbuk College", "경북과학대학교", 14, 1, 121, 121, 0, 0, 0, 0], ["Daehan Graduate School of Theology", "대한신학대학원대학교", 1, 2, 119, 0, 53, 34, 32, 0], ["Busan Women's College", "부산여자대학교", 3, 1, 118, 59, 0, 0, 44, 15], ["Saekyung University", "세경대학교", 9, 1, 109, 54, 0, 0, 55, 0], ["Inha Technical College", "인하공업전문대학", 2, 1, 105, 89, 0, 0, 0, 16], ["DGIST", "대구경북과학기술원", 4, 0, 103, 29, 12, 62, 0, 0], ["Soongsil Cyber University", "숭실사이버대학교", 0, 3, 95, 95, 0, 0, 0, 0], ["U1 University", "유원대학교", 10, 0, 95, 20, 10, 0, 65, 0], ["Wonkwang Health Science Univ.", "원광보건대학교", 12, 1, 94, 94, 0, 0, 0, 0], ["Woosong College", "우송정보대학", 5, 1, 93, 16, 0, 0, 77, 0], ["Doowon Technical University", "두원공과대학교", 1, 1, 92, 29, 0, 0, 63, 0], ["Korea Univ. of Media Arts", "한국영상대학교", 8, 1, 92, 66, 0, 0, 20, 6], ["Seoul Univ. of Buddhism", "서울불교대학원대학교", 0, 2, 86, 0, 45, 0, 41, 0], ["Dong-Ah Inst. of Media & Arts", "동아방송예술대학교", 1, 1, 79, 19, 0, 0, 60, 0], ["Korea Nat'l Univ. of Arts (K-ARTS)", "한국예술종합학교", 0, 0, 79, 63, 0, 0, 0, 16], ["University of Suwon", "수원대학교", 1, 0, 78, 11, 3, 15, 24, 25], ["KINGS (KEPCO Nuclear Grad. School)", "한국전력국제원자력대학원대학교", 7, 2, 77, 0, 58, 4, 0, 15], ["Seoul Cyber University", "서울사이버대학교", 0, 3, 77, 70, 7, 0, 0, 0], ["Hallym Univ. of Graduate Studies", "한림국제대학원대학교", 0, 2, 75, 0, 75, 0, 0, 0], ["Chongshin University", "총신대학교", 0, 0, 73, 9, 41, 0, 23, 0], ["Korean Bible University", "한국성서대학교", 0, 0, 73, 21, 5, 1, 46, 0], ["Torch Trinity Graduate Univ.", "횃불트리니티신학대학원대학교", 0, 2, 73, 0, 68, 5, 0, 0], ["Youngnam Theological Univ.", "영남신학대학교", 14, 0, 73, 16, 40, 3, 14, 0], ["Suwon Women's University", "수원여자대학교", 1, 1, 71, 9, 0, 0, 62, 0], ["Westminster Graduate School of Theology", "웨스트민스터신학대학원대학교", 1, 2, 65, 0, 42, 23, 0, 0], ["Sunhak UP Graduate University", "선학유피대학원대학교", 1, 2, 64, 0, 14, 8, 42, 0], ["Busan Digital University", "부산디지털대학교", 3, 3, 60, 60, 0, 0, 0, 0], ["Seoul Digital University", "서울디지털대학교", 0, 3, 59, 59, 0, 0, 0, 0], ["Gyeongbuk College of Health", "경북보건대학교", 14, 1, 58, 28, 0, 0, 30, 0], ["Wonkwang Digital University", "원광디지털대학교", 12, 3, 58, 55, 1, 2, 0, 0], ["Gangwon State University", "강원도립대학교", 9, 1, 57, 34, 0, 0, 23, 0], ["Daegu Health College", "대구보건대학교", 4, 1, 55, 55, 0, 0, 0, 0], ["Hanyeong University", "한영대학교", 13, 1, 54, 54, 0, 0, 0, 0], ["Yeungjin Cyber University", "영진사이버대학교", 4, 3, 52, 52, 0, 0, 0, 0], ["Open Cyber Univ. of Korea", "한국열린사이버대학교", 0, 3, 51, 51, 0, 0, 0, 0], ["Hanyang Women's University", "한양여자대학교", 0, 1, 50, 29, 0, 0, 10, 11], ["Seoul Institute of the Arts", "서울예술대학교", 1, 1, 49, 49, 0, 0, 0, 0], ["Kyungbuk College of Technology", "경북전문대학교", 14, 1, 48, 48, 0, 0, 0, 0], ["Busan Health University", "부산보건대학교", 3, 1, 42, 23, 0, 0, 19, 0], ["Korean Peninsula Int'l Grad. Univ.", "한반도국제대학원대학교", 0, 2, 42, 0, 12, 0, 30, 0], ["Digital Seoul Culture Arts Univ.", "디지털서울문화예술대학교", 0, 3, 40, 40, 0, 0, 0, 0], ["Gukje Cyber University", "국제사이버대학교", 1, 3, 40, 40, 0, 0, 0, 0], ["Daejeon Theological University", "대전신학대학교", 5, 0, 38, 0, 38, 0, 0, 0], ["Korea Lift College", "한국승강기대학교", 15, 1, 38, 38, 0, 0, 0, 0], ["NCC Graduate School of Cancer Science", "국립암센터국제암대학원대학교", 1, 2, 37, 0, 21, 16, 0, 0], ["Andong Science College", "안동과학대학교", 14, 1, 36, 28, 0, 0, 8, 0], ["Presbyterian Univ. & Seminary", "장로회신학대학교", 0, 0, 35, 5, 19, 11, 0, 0], ["Shingu College", "신구대학교", 1, 1, 34, 16, 0, 0, 18, 0], ["Chungkang College of Cultural Industries", "청강문화산업대학교", 1, 1, 29, 29, 0, 0, 0, 0], ["Honam Theological University", "호남신학대학교", 6, 0, 29, 25, 4, 0, 0, 0], ["Korea Nat'l Sport University", "한국체육대학교", 0, 0, 29, 14, 11, 4, 0, 0], ["Taejae University", "태재대학교", 0, 3, 28, 28, 0, 0, 0, 0], ["Korea Nat'l Univ. of Education", "한국교원대학교", 10, 0, 26, 0, 17, 9, 0, 0], ["Soongeui Women's College", "숭의여자대학교", 0, 1, 26, 2, 0, 0, 24, 0], ["Daegu Cyber University", "대구사이버대학교", 14, 3, 25, 25, 0, 0, 0, 0], ["Methodist Theological University", "감리교신학대학교", 0, 0, 24, 2, 9, 13, 0, 0], ["Suseong University", "수성대학교", 4, 1, 24, 12, 0, 0, 12, 0], ["Kaya University", "가야대학교", 15, 0, 23, 21, 2, 0, 0, 0], ["Sungsan Hyo University", "성산효대학원대학교", 2, 2, 22, 0, 14, 8, 0, 0], ["Namhae College", "경남도립남해대학", 15, 1, 20, 20, 0, 0, 0, 0], ["Dong Seoul University", "동서울대학교", 1, 1, 18, 11, 0, 0, 7, 0], ["Dongyang Mirae University", "동양미래대학교", 0, 1, 18, 18, 0, 0, 0, 0], ["Yuhan University", "유한대학교", 1, 1, 18, 17, 0, 0, 0, 1], ["Gongju Nat'l Univ. of Education", "공주교육대학교", 11, 0, 16, 0, 16, 0, 0, 0], ["Konyang Cyber University", "건양사이버대학교", 5, 3, 16, 14, 2, 0, 0, 0], ["Geochang College", "경남도립거창대학", 15, 1, 15, 15, 0, 0, 0, 0], ["KENTECH", "한국에너지공과대학교", 13, 0, 15, 0, 4, 11, 0, 0], ["Yeungnam Foreign Language College", "영남외국어대학", 14, 1, 15, 1, 0, 0, 14, 0], ["Seoul Venture University", "서울벤처대학원대학교", 0, 2, 14, 0, 4, 10, 0, 0], ["Korea Polytechnics Incheon", "한국폴리텍대학 인천캠퍼스", 2, 3, 13, 13, 0, 0, 0, 0], ["Kookje University", "국제대학교", 1, 1, 12, 12, 0, 0, 0, 0], ["Korea Baptist Theological Univ.", "한국침례신학대학교", 5, 0, 12, 4, 7, 1, 0, 0], ["Seongun University", "성운대학교", 14, 1, 12, 12, 0, 0, 0, 0], ["Baekseok Arts University", "백석예술대학교", 0, 0, 11, 11, 0, 0, 0, 0], ["Jeonghwa Arts College", "정화예술대학교", 0, 0, 11, 11, 0, 0, 0, 0], ["Neungin Graduate University", "능인대학원대학교", 1, 2, 11, 0, 11, 0, 0, 0], ["Hapdong Theological Seminary", "합동신학대학원대학교", 1, 2, 10, 0, 9, 1, 0, 0], ["Hwashin Cyber University", "화신사이버대학교", 3, 3, 10, 10, 0, 0, 0, 0], ["Korea Nat'l Univ. of Agri. & Fisheries", "한국농수산대학교", 12, 1, 9, 9, 0, 0, 0, 0], ["Korea Nat'l Univ. of Heritage", "한국전통문화대학교", 11, 0, 9, 5, 3, 1, 0, 0], ["Korea Polytechnics Seongnam", "한국폴리텍 I 대학 성남캠퍼스", 1, 3, 9, 9, 0, 0, 0, 0], ["Seoul Nat'l Univ. of Education", "서울교육대학교", 0, 0, 9, 0, 2, 0, 0, 7], ["Suwon Science College", "수원과학대학교", 1, 1, 9, 9, 0, 0, 0, 0], ["Jinju Health College", "진주보건대학교", 15, 1, 8, 8, 0, 0, 0, 0], ["Korea Polytechnics Asan", "한국폴리텍 IV 대학 아산캠퍼스", 11, 3, 8, 8, 0, 0, 0, 0], ["Munkyung College", "문경대학교", 14, 1, 8, 8, 0, 0, 0, 0], ["Daejeon Health University", "대전보건대학교", 5, 1, 7, 7, 0, 0, 0, 0], ["Korea Welfare Cyber College", "한국복지사이버대학교", 14, 3, 7, 7, 0, 0, 0, 0], ["Incheon Catholic University", "인천가톨릭대학교", 2, 0, 6, 6, 0, 0, 0, 0], ["Joong-Ang Sangha University", "중앙승가대학교", 1, 0, 5, 4, 0, 1, 0, 0], ["Korea Polytechnics Seoul Jungsu", "한국폴리텍대학 서울정수캠퍼스", 0, 3, 5, 5, 0, 0, 0, 0], ["Suwon Catholic University", "수원가톨릭대학교", 1, 0, 5, 2, 3, 0, 0, 0], ["Gwangju Health University", "광주보건대학교", 6, 1, 4, 4, 0, 0, 0, 0], ["Juan International University", "주안대학원대학교", 2, 2, 4, 0, 2, 2, 0, 0], ["Kaywon Univ. of Art & Design", "계원예술대학교", 1, 1, 4, 0, 0, 0, 0, 4], ["Korea Counseling Graduate Univ.", "한국상담대학원대학교", 0, 2, 4, 0, 4, 0, 0, 0], ["Korea Polytechnics Daejeon", "한국폴리텍IV대학 대전캠퍼스", 5, 3, 4, 4, 0, 0, 0, 0], ["Korea Tourism College", "한국관광대학교", 1, 1, 4, 4, 0, 0, 0, 0], ["Bible Baptist Graduate School", "성서침례대학원대학교", 1, 2, 3, 0, 2, 1, 0, 0], ["Busan Presbyterian University", "부산장신대학교", 15, 0, 3, 0, 3, 0, 0, 0], ["Full Gospel Graduate University", "순복음대학원대학교", 0, 2, 3, 0, 0, 3, 0, 0], ["Hallym Polytechnic University", "한림성심대학교", 9, 1, 3, 3, 0, 0, 0, 0], ["Korea Golf Univ. of Science & Tech", "한국골프과학기술대학교", 9, 1, 3, 3, 0, 0, 0, 0], ["Seoul Bible Graduate School", "서울성경신학대학원대학교", 0, 2, 3, 0, 3, 0, 0, 0], ["Baewha Women's University", "배화여자대학교", 0, 1, 2, 2, 0, 0, 0, 0], ["Busan Kyungsang College", "부산경상대학교", 3, 1, 2, 2, 0, 0, 0, 0], ["Busan Nat'l Univ. of Education", "부산교육대학교", 3, 0, 2, 0, 2, 0, 0, 0], ["Catholic Kkottongnae University", "가톨릭꽃동네대학교", 10, 0, 2, 2, 0, 0, 0, 0], ["Chungnam State University", "충남도립대학교", 11, 1, 2, 2, 0, 0, 0, 0], ["Graduate School of Practical Theology", "실천신학대학원대학교", 1, 2, 2, 0, 2, 0, 0, 0], ["Gyeongin Nat'l Univ. of Education", "경인교육대학교", 2, 0, 2, 0, 0, 0, 0, 2], ["Healing & Counseling Graduate Univ.", "치유상담대학원대학교", 0, 2, 2, 0, 2, 0, 0, 0], ["Korea Polytechnics Gumi", "한국폴리텍대학 구미캠퍼스", 14, 3, 2, 2, 0, 0, 0, 0], ["Korea Polytechnics Semiconductor", "한국폴리텍특성화대학 반도체융합캠퍼스", 1, 3, 2, 2, 0, 0, 0, 0], ["Korea Polytechnics Ulsan", "한국폴리텍 VII 대학 울산캠퍼스", 7, 3, 2, 2, 0, 0, 0, 0], ["Korea Polytechnics Wonju", "한국폴리텍 III 대학 원주캠퍼스", 9, 3, 2, 2, 0, 0, 0, 0], ["Univ. of North Korean Studies", "북한대학원대학교", 0, 2, 2, 0, 1, 1, 0, 0], ["World Cyber College", "세계사이버대학", 1, 3, 2, 2, 0, 0, 0, 0], ["Chinju Nat'l Univ. of Education", "진주교육대학교", 15, 0, 1, 0, 1, 0, 0, 0], ["Chuncheon Nat'l Univ. of Education", "춘천교육대학교", 9, 0, 1, 0, 0, 0, 0, 1], ["Daedong College", "대동대학교", 3, 1, 1, 1, 0, 0, 0, 0], ["Daegu Nat'l Univ. of Education", "대구교육대학교", 4, 0, 1, 0, 0, 1, 0, 0], ["Daegu Technical University", "대구공업대학교", 4, 1, 1, 1, 0, 0, 0, 0], ["Daejeon Catholic University", "대전가톨릭대학교", 8, 0, 1, 1, 0, 0, 0, 0], ["Ezra Bible Univ. for Graduate Studies", "에스라성경대학원대학교", 1, 2, 1, 0, 1, 0, 0, 0], ["Gwangju Catholic University", "광주가톨릭대학교", 13, 0, 1, 1, 0, 0, 0, 0], ["Gwangju Nat'l Univ. of Education", "광주교육대학교", 6, 0, 1, 0, 1, 0, 0, 0], ["Hwaseong Medi-Science University", "화성의과학대학교", 1, 0, 1, 1, 0, 0, 0, 0], ["Korea Polytechnics Aviation", "한국폴리텍대학 항공캠퍼스", 15, 3, 1, 1, 0, 0, 0, 0], ["Korea Polytechnics Hwaseong", "한국폴리텍 II 대학 화성캠퍼스", 1, 3, 1, 1, 0, 0, 0, 0], ["Korea Polytechnics Jeju", "한국폴리텍 I 대학 제주캠퍼스", 16, 3, 1, 1, 0, 0, 0, 0], ["Korea Polytechnics Jeonbuk", "한국폴리텍 V 대학 전북캠퍼스", 12, 3, 1, 1, 0, 0, 0, 0], ["Korea Polytechnics Nam-Incheon", "한국폴리텍 II 대학 남인천캠퍼스", 2, 3, 1, 1, 0, 0, 0, 0], ["Korea Polytechnics Seoul Gangseo", "한국폴리텍대학 서울강서캠퍼스", 0, 3, 1, 1, 0, 0, 0, 0], ["Luther University", "루터대학교", 1, 0, 1, 1, 0, 0, 0, 0], ["Nonghyup University", "농협대학교", 1, 1, 1, 1, 0, 0, 0, 0], ["Paekche Institute of the Arts", "백제예술대학교", 12, 1, 1, 1, 0, 0, 0, 0], ["Salvation Army Graduate Univ.", "구세군사관대학원대학교", 1, 2, 1, 0, 1, 0, 0, 0], ["Seoul Graduate School of Counseling", "서울상담심리대학원대학교", 0, 2, 1, 0, 1, 0, 0, 0], ["Yeungnam Cyber University", "영남사이버대학교", 14, 3, 1, 1, 0, 0, 0, 0], ["Yonam College", "연암대학교", 11, 1, 1, 1, 0, 0, 0, 0], ["Youngsan Univ. of Seon Studies", "영산선학대학교", 13, 0, 1, 1, 0, 0, 0, 0]];

  // Seamless puzzle-piece provincial fills & deduplicated shared border arcs (zero overlapping seams)
  const MP_PUZZLE = { "provs": { "Gyeonggi": "M23.7 59.7L27.7 58.7Q31.7 57.7 32.4 51.9Q33 46 36.9 44.6Q40.7 43.3 41.9 39.1Q43 35 50 29L57 23L59.6 27.6Q62.3 32.3 64.8 31.3Q67.3 30.3 68 33.1Q68.7 36 72.3 35.5Q76 35 76.5 38.5Q77 42 79.5 42.5Q82 43 83.8 45.1Q85.7 47.3 85.3 49.6Q85 52 83 53Q81 54 81.5 61.5Q82 69 84 68Q86 67 88.3 69.5Q90.7 72 94.7 72.8Q98.7 73.7 96.5 75.7Q94.3 77.7 95.7 80.5Q97 83.3 95.5 85Q94 86.7 93.5 92.5L93 98.3L91.5 100.7Q90 103 88.5 102.5Q87 102 87 104Q87 106 85 108Q83 110 80.5 109.5Q78 109 73.2 114.3L68.3 119.7L63.1 117.3Q58 115 50.4 118Q42.7 121 40.5 117.3L38.3 113.7L35 107Q31.7 100.3 28.4 98.8Q25 97.3 27.1 93.7L29.3 90L34 86Q38.7 82 38.7 78.2L38.7 74.3L39.9 74.7Q41 75 41 77.5Q41 80 42.5 79Q44 78 45 80.5Q46 83 48.5 81.8Q51 80.7 53.4 81.7Q55.7 82.7 57.9 81.3Q60 80 59.6 78.3Q59.3 76.7 60.6 75.8Q62 75 61.5 73.5Q61 72 59.1 72.8Q57.3 73.7 57.1 69.3Q57 65 55 64.5Q53 64 51.6 66.3Q50.3 68.7 48.1 68.3Q46 68 46 70Q46 72 42.6 72L39.3 72L35.8 70Q32.3 68 29.6 69.8L27 71.7L25.3 70L23.7 59.7Z", "Gangwon": "M57 23L64.8 21Q72.7 19 90 21Q107.3 23 115.8 17.4Q124.3 11.7 126.2 5.8Q128 0 135 16.6Q142 33.3 155 49.5Q168 65.7 176.5 80.7Q185 95.7 185 99.3L185 103L181 105.5Q177 108 177.5 109Q178 110 174.2 108Q170.3 106 169.2 107Q168 108 164 107.5Q160 107 159.3 108.5Q158.7 110 155.3 108Q152 106 151.3 108.3Q150.7 110.7 147.8 109.3L145 108L141.5 107.5Q138 107 137 105.5Q136 104 134 105Q132 106 131 104Q130 102 127.5 103Q125 104 124.2 102.8Q123.3 101.7 125.2 99.8Q127 98 123.7 97Q120.3 96 115.2 98Q110 100 109.5 98Q109 96 107.3 95.5Q105.7 95 104.3 96Q103 97 103.3 99.2Q103.7 101.3 100 102.2Q96.3 103 94.7 100.7L93 98.3L93.5 92.5Q94 86.7 95.5 85Q97 83.3 95.7 80.5Q94.3 77.7 96.5 75.7Q98.7 73.7 94.7 72.8Q90.7 72 88.3 69.5Q86 67 84 68Q82 69 81.5 61.5Q81 54 83 53Q85 52 85.3 49.6Q85.7 47.3 83.8 45.1Q82 43 79.5 42.5Q77 42 76.5 38.5Q76 35 72.3 35.5Q68.7 36 68 33.1Q67.3 30.3 64.8 31.3Q62.3 32.3 59.6 27.6L57 23Z", "Chungbuk": "M67.7 134.7L69.3 132.5Q71 130.3 73 130.2Q75 130 71.7 124.8L68.3 119.7L73.2 114.3Q78 109 80.5 109.5Q83 110 85 108Q87 106 87 104Q87 102 88.5 102.5Q90 103 91.5 100.7L93 98.3L94.7 100.7Q96.3 103 100 102.2Q103.7 101.3 103.3 99.2Q103 97 104.3 96Q105.7 95 107.3 95.5Q109 96 109.5 98Q110 100 115.2 98Q120.3 96 123.7 97Q127 98 125.2 99.8Q123.3 101.7 124.2 102.8Q125 104 127.5 103Q130 102 131 104Q132 106 134 105Q136 104 137 105.5Q138 107 141.5 107.5L145 108L139 113Q133 118 132.5 122Q132 126 129 126Q126 126 124 124Q122 122 121 124Q120 126 115.5 126Q111 126 111.2 129.3Q111.3 132.7 108.2 131.8Q105 131 104.5 133Q104 135 102.7 135Q101.3 135 102.7 135.5Q104 136 104 138.3Q104 140.7 102.3 138.8Q100.7 137 98.5 139Q96.3 141 99.7 143.8Q103 146.7 101 155.3Q99 164 100.7 163Q102.3 162 104 163.5Q105.7 165 108.2 164.8Q110.7 164.7 110.8 166.8Q111 169 109 169Q107 169 106.5 173.5Q106 178 103.5 179.5L101 181L97.3 181.5Q93.7 182 90.5 180L87.3 178L86.2 173Q85 168 83 166.5Q81 165 80 165.7L79 166.3L81 160.5Q83 154.7 81.5 154.2Q80 153.7 79.5 151.8Q79 150 77.8 151Q76.7 152 75.2 150.3L73.7 148.7L73.5 146Q73.3 143.3 71.7 143.7Q70 144 68.8 142.7Q67.7 141.3 67.7 138L67.7 134.7Z", "Chungnam": "M87.3 178L86.7 180.5Q86 183 83.5 181.5Q81 180 81.5 181.5Q82 183 79.5 183.5Q77 184 73.5 179Q70 174 63.9 176.5Q57.7 179 55.9 176Q54 173 50.5 172.8Q47 172.7 46 172.8Q45 173 44.5 176Q44 179 40.5 180Q37 181 36.4 182.3Q35.7 183.7 33.5 183.5L31.3 183.3L30.8 180.2Q30.3 177 26.1 174.7Q22 172.3 24 168.2Q26 164 23.5 153.3Q21 142.7 18 142.7Q15 142.7 17.1 148.7Q19.3 154.7 16.3 153.5Q13.3 152.3 12.7 145Q12 137.7 10.2 135.7Q8.3 133.7 5.7 134.8Q3 136 2 132.5Q1 129 3.1 124.7Q5.3 120.3 14.2 114.2Q23 108 30.6 110.8L38.3 113.7L40.5 117.3Q42.7 121 50.4 118Q58 115 63.1 117.3L68.3 119.7L71.7 124.8Q75 130 73 130.2Q71 130.3 69.3 132.5L67.7 134.7L62.9 133.8Q58 133 59 137Q60 141 61.5 142Q63 143 62.5 147.5Q62 152 64.5 153L67 154L66 158.5Q65 163 66.5 163.5Q68 164 68.5 166.5Q69 169 70.5 168.7Q72 168.3 72 166.3Q72 164.3 73.8 166.7Q75.7 169 77.3 167.7L79 166.3L80 165.7Q81 165 83 166.5Q85 168 86.2 173L87.3 178Z", "Jeonbuk": "M18.7 222.7L20.4 219.3Q22 216 25.6 215Q29.3 214 25.1 212.2Q21 210.3 23.4 207Q25.7 203.7 22.9 199.3Q20 195 22 190Q24 185 27.6 184.2L31.3 183.3L33.5 183.5Q35.7 183.7 36.4 182.3Q37 181 40.5 180Q44 179 44.5 176Q45 173 46 172.8Q47 172.7 50.5 172.8Q54 173 55.9 176Q57.7 179 63.9 176.5Q70 174 73.5 179Q77 184 79.5 183.5Q82 183 81.5 181.5Q81 180 83.5 181.5Q86 183 86.7 180.5L87.3 178L90.5 180Q93.7 182 97.3 181.5L101 181L102 183.8Q103 186.7 102 187.8L101 189L95 194Q89 199 88 204.7Q87 210.3 85.5 212.2Q84 214 85.5 214.5Q87 215 88 218.7Q89 222.3 86.5 227L84 231.7L80.8 229.3Q77.7 227 75.5 229.3Q73.3 231.7 67.5 230.3Q61.7 229 59.2 230.5Q56.7 232 55.4 231Q54 230 53.5 225Q53 220 50.5 222.5Q48 225 44.4 222Q40.7 219 38.4 220Q36 221 36.5 222.5Q37 224 34 227.5Q31 231 29.5 230.5Q28 230 27.6 231Q27.3 232 25.8 231.3Q24.3 230.7 23.1 226.8Q22 223 20.4 222.8L18.7 222.7Z", "Jeonnam": "M96.3 264.7L95.2 267.9Q94 271 90.2 273.1Q86.3 275.3 87 277Q87.7 278.7 85 277.4Q82.3 276 83.5 272.9Q84.7 269.7 82.3 266.4Q80 263 76.7 265.4Q73.3 267.7 72.7 269.5Q72 271.3 76 276.3Q80 281.3 75 286.6Q70 292 64 289Q58 286 60.4 279.5Q62.7 273 57 276.9Q51.3 280.7 49.6 286.4Q48 292 42.6 290.9Q37.3 289.7 33.1 293Q29 296.3 29 298.6Q29 301 25 300Q21 299 19.6 291.5Q18.3 284 15 290.4Q11.7 296.7 7 297.5Q2.3 298.3 1.1 295.1Q0 292 3.6 288.9Q7.3 285.7 9 278Q10.7 270.3 12.3 271Q14 271.7 15.8 267.9Q17.7 264 14.3 259.6Q11 255.3 13.3 252.8Q15.7 250.3 11.3 251.2Q7 252 5 249.3Q3 246.7 9 244Q15 241.3 13 239Q11 236.7 14.8 229.7L18.7 222.7L20.4 222.8Q22 223 23.1 226.8Q24.3 230.7 25.8 231.3Q27.3 232 27.6 231Q28 230 29.5 230.5Q31 231 34 227.5Q37 224 36.5 222.5Q36 221 38.4 220Q40.7 219 44.4 222Q48 225 50.5 222.5Q53 220 53.5 225Q54 230 55.4 231Q56.7 232 59.2 230.5Q61.7 229 67.5 230.3Q73.3 231.7 75.5 229.3Q77.7 227 80.8 229.3L84 231.7L85 236Q86 240.3 91 246Q96 251.7 95 253.5Q94 255.3 95.2 260L96.3 264.7ZM50.4 240.3Q48.7 239.7 47.9 237.3Q47 235 43.4 236.5Q39.7 238 37.9 236.5Q36 235 35.5 236.5Q35 238 33.5 238.5Q32 239 32.5 240Q33 241 32 242.3Q31 243.7 31.5 244.8Q32 246 34 245.5Q36 245 36.5 247Q37 249 38.9 249Q40.7 249 44.5 248.5Q48.3 248 50.1 246.2Q52 244.3 52 242.7Q52 241 50.4 240.3Z", "Gyeongbuk": "M101 181L103.5 179.5Q106 178 106.5 173.5Q107 169 109 169Q111 169 110.8 166.8Q110.7 164.7 108.2 164.8Q105.7 165 104 163.5Q102.3 162 100.7 163Q99 164 101 155.3Q103 146.7 99.7 143.8Q96.3 141 98.5 139Q100.7 137 102.3 138.8Q104 140.7 104 138.3Q104 136 102.7 135.5Q101.3 135 102.7 135Q104 135 104.5 133Q105 131 108.2 131.8Q111.3 132.7 111.2 129.3Q111 126 115.5 126Q120 126 121 124Q122 122 124 124Q126 126 129 126Q132 126 132.5 122Q133 118 139 113L145 108L147.8 109.3Q150.7 110.7 151.3 108.3Q152 106 155.3 108Q158.7 110 159.3 108.5Q160 107 164 107.5Q168 108 169.2 107Q170.3 106 174.2 108Q178 110 177.5 109Q177 108 181 105.5L185 103L188.5 115.8Q192 128.7 190 133.7Q188 138.7 187 154Q186 169.3 187.5 172.8Q189 176.3 187.5 177.8Q186 179.3 188 181.7Q190 184 193.2 180.7Q196.3 177.3 197.2 179.5Q198 181.7 194 194.3L190 207L186.8 206Q183.7 205 182.2 206.5Q180.7 208 179.8 206Q179 204 175.7 203.3Q172.3 202.7 168.7 206.2L165 209.7L161.5 208.8Q158 208 155.7 210.3Q153.3 212.7 147.2 212.3Q141 212 139.3 208.5L137.7 205L139.2 203Q140.7 201 141.8 201Q143 201 143 202.5Q143 204 144.8 203.2Q146.7 202.3 146.3 200.2Q146 198 148.5 195Q151 192 149.2 187Q147.3 182 143.3 184Q139.3 186 138.7 185.2Q138 184.3 137 187.7Q136 191 135.2 189Q134.3 187 132.2 188.5Q130 190 130 191.5Q130 193 132.3 194.5Q134.7 196 133.3 196Q132 196 131 197.8Q130 199.7 131 201.8Q132 204 130 204Q128 204 129.5 205.8Q131 207.7 130 208.8L129 210L127.2 208.7Q125.3 207.3 121.2 207.2Q117 207 118 204.8Q119 202.7 117 198.8Q115 195 109.5 194Q104 193 102.5 191L101 189L102 187.8Q103 186.7 102 183.8L101 181Z", "Gyeongnam": "M84 231.7L86.5 227Q89 222.3 88 218.7Q87 215 85.5 214.5Q84 214 85.5 212.2Q87 210.3 88 204.7Q89 199 95 194L101 189L102.5 191Q104 193 109.5 194Q115 195 117 198.8Q119 202.7 118 204.8Q117 207 121.2 207.2Q125.3 207.3 127.2 208.7L129 210L132.5 209Q136 208 136.8 206.5L137.7 205L139.3 208.5Q141 212 147.2 212.3Q153.3 212.7 155.7 210.3Q158 208 161.5 208.8L165 209.7L164.3 212.7Q163.7 215.7 165.7 215.8Q167.7 216 170.8 219.5Q174 223 175 222.5Q176 222 176 224L176 226L173.5 226.5Q171 227 171.2 229Q171.3 231 168.3 232.3Q165.3 233.7 164.7 235.3Q164 237 158.5 239.5Q153 242 153.8 244.5L154.7 247L152.7 247.8Q150.7 248.7 147 245.7Q143.3 242.7 143.3 245.5Q143.3 248.3 140.8 246.8Q138.3 245.3 136.2 246.5Q134 247.7 134.5 254.3Q135 261 140.5 255.5Q146 250 147.3 250.8Q148.7 251.7 149.3 259.9Q150 268 148.5 267.4Q147 266.7 144.5 270.2Q142 273.7 138.2 267.9Q134.3 262 132.2 263.5Q130 265 125.7 261Q121.3 257 118 259Q114.7 261 112 256.9Q109.3 252.7 106 254Q102.7 255.3 102.3 259.3Q102 263.3 107 264.6Q112 266 111.3 269.6Q110.7 273.3 105.3 272.6Q100 272 98.2 268.4L96.3 264.7L95.2 260Q94 255.3 95 253.5Q96 251.7 91 246Q86 240.3 85 236L84 231.7Z", "Jeju": "M43.9 357Q48 360.7 45.1 365.7Q42.3 370.7 39.1 372.5Q36 374.3 24.5 375.1Q13 376 11.3 377.5Q9.7 379 6.8 375.9Q4 372.7 4 370.7Q4 368.7 8 364.4Q12 360 21.4 357Q30.7 354 35.2 353.6Q39.7 353.3 43.9 357Z", "Seoul": "M39.3 72L42.6 72Q46 72 46 70Q46 68 48.1 68.3Q50.3 68.7 51.6 66.3Q53 64 55 64.5Q57 65 57.1 69.3Q57.3 73.7 59.1 72.8Q61 72 61.5 73.5Q62 75 60.6 75.8Q59.3 76.7 59.6 78.3Q60 80 57.9 81.3Q55.7 82.7 53.4 81.7Q51 80.7 48.5 81.8Q46 83 45 80.5Q44 78 42.5 79Q41 80 41 77.5Q41 75 39.9 74.7L38.7 74.3L39.3 72Z", "Incheon": "M25.3 70L21 70.5Q16.7 71 17.2 68.3Q17.7 65.7 15.8 64.3Q14 63 15.3 59Q16.7 55 20.2 57.4L23.7 59.7L25.3 70ZM27 71.7L29.6 69.8Q32.3 68 35.8 70L39.3 72L38.7 74.3L38.7 78.2Q38.7 82 34 86L29.3 90L27 71.7Z", "Sejong": "M67 154L64.5 153Q62 152 62.5 147.5Q63 143 61.5 142Q60 141 59 137Q58 133 62.9 133.8L67.7 134.7L67.7 138Q67.7 141.3 68.8 142.7Q70 144 71.7 143.7Q73.3 143.3 73.5 146L73.7 148.7L67 154Z", "Daejeon": "M67 154L73.7 148.7L75.2 150.3Q76.7 152 77.8 151Q79 150 79.5 151.8Q80 153.7 81.5 154.2Q83 154.7 81 160.5L79 166.3L77.3 167.7Q75.7 169 73.8 166.7Q72 164.3 72 166.3Q72 168.3 70.5 168.7Q69 169 68.5 166.5Q68 164 66.5 163.5Q65 163 66 158.5L67 154Z", "Gwangju": "M50.4 240.3Q52 241 52 242.7Q52 244.3 50.1 246.2Q48.3 248 44.5 248.5Q40.7 249 38.9 249Q37 249 36.5 247Q36 245 34 245.5Q32 246 31.5 244.8Q31 243.7 32 242.3Q33 241 32.5 240Q32 239 33.5 238.5Q35 238 35.5 236.5Q36 235 37.9 236.5Q39.7 238 43.4 236.5Q47 235 47.9 237.3Q48.7 239.7 50.4 240.3Z", "Daegu": "M129 210L130 208.8Q131 207.7 129.5 205.8Q128 204 130 204Q132 204 131 201.8Q130 199.7 131 197.8Q132 196 133.3 196Q134.7 196 132.3 194.5Q130 193 130 191.5Q130 190 132.2 188.5Q134.3 187 135.2 189Q136 191 137 187.7Q138 184.3 138.7 185.2Q139.3 186 143.3 184Q147.3 182 149.2 187Q151 192 148.5 195Q146 198 146.3 200.2Q146.7 202.3 144.8 203.2Q143 204 143 202.5Q143 201 141.8 201Q140.7 201 139.2 203L137.7 205L136.8 206.5Q136 208 132.5 209L129 210Z", "Ulsan": "M165 209.7L168.7 206.2Q172.3 202.7 175.7 203.3Q179 204 179.8 206Q180.7 208 182.2 206.5Q183.7 205 186.8 206L190 207L190 213Q190 219 187.5 220.2Q185 221.3 183.5 225.7L182 230L180.5 228Q179 226 177.5 226L176 226L176 224Q176 222 175 222.5Q174 223 170.8 219.5Q167.7 216 165.7 215.8Q163.7 215.7 164.3 212.7L165 209.7Z", "Busan": "M182 230L176.7 238.3Q171.3 246.7 169.5 245.8Q167.7 245 165.3 247.7Q163 250.3 161.5 248.3Q160 246.3 157.3 246.7L154.7 247L153.8 244.5Q153 242 158.5 239.5Q164 237 164.7 235.3Q165.3 233.7 168.3 232.3Q171.3 231 171.2 229Q171 227 173.5 226.5L176 226L177.5 226Q179 226 180.5 228L182 230Z" }, "borders": [[null, "Jeonnam", "M18.7 222.7L14.8 229.7Q11 236.7 13 239Q15 241.3 9 244Q3 246.7 5 249.3Q7 252 11.3 251.2Q15.7 250.3 13.3 252.8Q11 255.3 14.3 259.6Q17.7 264 15.8 267.9Q14 271.7 12.3 271Q10.7 270.3 9 278Q7.3 285.7 3.6 288.9Q0 292 1.1 295.1Q2.3 298.3 7 297.5Q11.7 296.7 15 290.4Q18.3 284 19.6 291.5Q21 299 25 300Q29 301 29 298.6Q29 296.3 33.1 293Q37.3 289.7 42.6 290.9Q48 292 49.6 286.4Q51.3 280.7 57 276.9Q62.7 273 60.4 279.5Q58 286 64 289Q70 292 75 286.6Q80 281.3 76 276.3Q72 271.3 72.7 269.5Q73.3 267.7 76.7 265.4Q80 263 82.3 266.4Q84.7 269.7 83.5 272.9Q82.3 276 85 277.4Q87.7 278.7 87 277Q86.3 275.3 90.2 273.1Q94 271 95.2 267.9L96.3 264.7"], ["Jeonbuk", null, "M18.7 222.7L20.4 219.3Q22 216 25.6 215Q29.3 214 25.1 212.2Q21 210.3 23.4 207Q25.7 203.7 22.9 199.3Q20 195 22 190Q24 185 27.6 184.2L31.3 183.3"], ["Jeonnam", "Jeonbuk", "M18.7 222.7L20.4 222.8Q22 223 23.1 226.8Q24.3 230.7 25.8 231.3Q27.3 232 27.6 231Q28 230 29.5 230.5Q31 231 34 227.5Q37 224 36.5 222.5Q36 221 38.4 220Q40.7 219 44.4 222Q48 225 50.5 222.5Q53 220 53.5 225Q54 230 55.4 231Q56.7 232 59.2 230.5Q61.7 229 67.5 230.3Q73.3 231.7 75.5 229.3Q77.7 227 80.8 229.3L84 231.7"], [null, "Incheon", "M23.7 59.7L20.2 57.4Q16.7 55 15.3 59Q14 63 15.8 64.3Q17.7 65.7 17.2 68.3Q16.7 71 21 70.5L25.3 70"], ["Gyeonggi", null, "M23.7 59.7L27.7 58.7Q31.7 57.7 32.4 51.9Q33 46 36.9 44.6Q40.7 43.3 41.9 39.1Q43 35 50 29L57 23"], ["Incheon", "Gyeonggi", "M23.7 59.7L25.3 70"], [null, "Gyeonggi", "M25.3 70L27 71.7"], ["Incheon", "Gyeonggi", "M27 71.7L29.6 69.8Q32.3 68 35.8 70L39.3 72"], [null, "Incheon", "M27 71.7L29.3 90"], ["Gyeonggi", "Incheon", "M29.3 90L34 86Q38.7 82 38.7 78.2L38.7 74.3"], [null, "Gyeonggi", "M29.3 90L27.1 93.7Q25 97.3 28.4 98.8Q31.7 100.3 35 107L38.3 113.7"], ["Jeonbuk", "Chungnam", "M31.3 183.3L33.5 183.5Q35.7 183.7 36.4 182.3Q37 181 40.5 180Q44 179 44.5 176Q45 173 46 172.8Q47 172.7 50.5 172.8Q54 173 55.9 176Q57.7 179 63.9 176.5Q70 174 73.5 179Q77 184 79.5 183.5Q82 183 81.5 181.5Q81 180 83.5 181.5Q86 183 86.7 180.5L87.3 178"], ["Chungnam", null, "M31.3 183.3L30.8 180.2Q30.3 177 26.1 174.7Q22 172.3 24 168.2Q26 164 23.5 153.3Q21 142.7 18 142.7Q15 142.7 17.1 148.7Q19.3 154.7 16.3 153.5Q13.3 152.3 12.7 145Q12 137.7 10.2 135.7Q8.3 133.7 5.7 134.8Q3 136 2 132.5Q1 129 3.1 124.7Q5.3 120.3 14.2 114.2Q23 108 30.6 110.8L38.3 113.7"], ["Chungnam", "Gyeonggi", "M38.3 113.7L40.5 117.3Q42.7 121 50.4 118Q58 115 63.1 117.3L68.3 119.7"], ["Gyeonggi", "Seoul", "M38.7 74.3L39.9 74.7Q41 75 41 77.5Q41 80 42.5 79Q44 78 45 80.5Q46 83 48.5 81.8Q51 80.7 53.4 81.7Q55.7 82.7 57.9 81.3Q60 80 59.6 78.3Q59.3 76.7 60.6 75.8Q62 75 61.5 73.5Q61 72 59.1 72.8Q57.3 73.7 57.1 69.3Q57 65 55 64.5Q53 64 51.6 66.3Q50.3 68.7 48.1 68.3Q46 68 46 70Q46 72 42.6 72L39.3 72"], ["Seoul", "Incheon", "M38.7 74.3L39.3 72"], ["Gangwon", null, "M57 23L64.8 21Q72.7 19 90 21Q107.3 23 115.8 17.4Q124.3 11.7 126.2 5.8Q128 0 135 16.6Q142 33.3 155 49.5Q168 65.7 176.5 80.7Q185 95.7 185 99.3L185 103"], ["Gyeonggi", "Gangwon", "M57 23L59.6 27.6Q62.3 32.3 64.8 31.3Q67.3 30.3 68 33.1Q68.7 36 72.3 35.5Q76 35 76.5 38.5Q77 42 79.5 42.5Q82 43 83.8 45.1Q85.7 47.3 85.3 49.6Q85 52 83 53Q81 54 81.5 61.5Q82 69 84 68Q86 67 88.3 69.5Q90.7 72 94.7 72.8Q98.7 73.7 96.5 75.7Q94.3 77.7 95.7 80.5Q97 83.3 95.5 85Q94 86.7 93.5 92.5L93 98.3"], ["Sejong", "Chungnam", "M67 154L64.5 153Q62 152 62.5 147.5Q63 143 61.5 142Q60 141 59 137Q58 133 62.9 133.8L67.7 134.7"], ["Daejeon", "Sejong", "M67 154L73.7 148.7"], ["Chungnam", "Daejeon", "M67 154L66 158.5Q65 163 66.5 163.5Q68 164 68.5 166.5Q69 169 70.5 168.7Q72 168.3 72 166.3Q72 164.3 73.8 166.7Q75.7 169 77.3 167.7L79 166.3"], ["Chungbuk", "Chungnam", "M67.7 134.7L69.3 132.5Q71 130.3 73 130.2Q75 130 71.7 124.8L68.3 119.7"], ["Sejong", "Chungbuk", "M67.7 134.7L67.7 138Q67.7 141.3 68.8 142.7Q70 144 71.7 143.7Q73.3 143.3 73.5 146L73.7 148.7"], ["Chungbuk", "Gyeonggi", "M68.3 119.7L73.2 114.3Q78 109 80.5 109.5Q83 110 85 108Q87 106 87 104Q87 102 88.5 102.5Q90 103 91.5 100.7L93 98.3"], ["Daejeon", "Chungbuk", "M73.7 148.7L75.2 150.3Q76.7 152 77.8 151Q79 150 79.5 151.8Q80 153.7 81.5 154.2Q83 154.7 81 160.5L79 166.3"], ["Chungnam", "Chungbuk", "M79 166.3L80 165.7Q81 165 83 166.5Q85 168 86.2 173L87.3 178"], ["Gyeongnam", "Jeonbuk", "M84 231.7L86.5 227Q89 222.3 88 218.7Q87 215 85.5 214.5Q84 214 85.5 212.2Q87 210.3 88 204.7Q89 199 95 194L101 189"], ["Jeonnam", "Gyeongnam", "M84 231.7L85 236Q86 240.3 91 246Q96 251.7 95 253.5Q94 255.3 95.2 260L96.3 264.7"], ["Jeonbuk", "Chungbuk", "M87.3 178L90.5 180Q93.7 182 97.3 181.5L101 181"], ["Chungbuk", "Gangwon", "M93 98.3L94.7 100.7Q96.3 103 100 102.2Q103.7 101.3 103.3 99.2Q103 97 104.3 96Q105.7 95 107.3 95.5Q109 96 109.5 98Q110 100 115.2 98Q120.3 96 123.7 97Q127 98 125.2 99.8Q123.3 101.7 124.2 102.8Q125 104 127.5 103Q130 102 131 104Q132 106 134 105Q136 104 137 105.5Q138 107 141.5 107.5L145 108"], [null, "Gyeongnam", "M96.3 264.7L98.2 268.4Q100 272 105.3 272.6Q110.7 273.3 111.3 269.6Q112 266 107 264.6Q102 263.3 102.3 259.3Q102.7 255.3 106 254Q109.3 252.7 112 256.9Q114.7 261 118 259Q121.3 257 125.7 261Q130 265 132.2 263.5Q134.3 262 138.2 267.9Q142 273.7 144.5 270.2Q147 266.7 148.5 267.4Q150 268 149.3 259.9Q148.7 251.7 147.3 250.8Q146 250 140.5 255.5Q135 261 134.5 254.3Q134 247.7 136.2 246.5Q138.3 245.3 140.8 246.8Q143.3 248.3 143.3 245.5Q143.3 242.7 147 245.7Q150.7 248.7 152.7 247.8L154.7 247"], ["Gyeongbuk", "Chungbuk", "M101 181L103.5 179.5Q106 178 106.5 173.5Q107 169 109 169Q111 169 110.8 166.8Q110.7 164.7 108.2 164.8Q105.7 165 104 163.5Q102.3 162 100.7 163Q99 164 101 155.3Q103 146.7 99.7 143.8Q96.3 141 98.5 139Q100.7 137 102.3 138.8Q104 140.7 104 138.3Q104 136 102.7 135.5Q101.3 135 102.7 135Q104 135 104.5 133Q105 131 108.2 131.8Q111.3 132.7 111.2 129.3Q111 126 115.5 126Q120 126 121 124Q122 122 124 124Q126 126 129 126Q132 126 132.5 122Q133 118 139 113L145 108"], ["Jeonbuk", "Gyeongbuk", "M101 181L102 183.8Q103 186.7 102 187.8L101 189"], ["Gyeongnam", "Gyeongbuk", "M101 189L102.5 191Q104 193 109.5 194Q115 195 117 198.8Q119 202.7 118 204.8Q117 207 121.2 207.2Q125.3 207.3 127.2 208.7L129 210"], ["Daegu", "Gyeongbuk", "M129 210L130 208.8Q131 207.7 129.5 205.8Q128 204 130 204Q132 204 131 201.8Q130 199.7 131 197.8Q132 196 133.3 196Q134.7 196 132.3 194.5Q130 193 130 191.5Q130 190 132.2 188.5Q134.3 187 135.2 189Q136 191 137 187.7Q138 184.3 138.7 185.2Q139.3 186 143.3 184Q147.3 182 149.2 187Q151 192 148.5 195Q146 198 146.3 200.2Q146.7 202.3 144.8 203.2Q143 204 143 202.5Q143 201 141.8 201Q140.7 201 139.2 203L137.7 205"], ["Gyeongnam", "Daegu", "M129 210L132.5 209Q136 208 136.8 206.5L137.7 205"], ["Gyeongnam", "Gyeongbuk", "M137.7 205L139.3 208.5Q141 212 147.2 212.3Q153.3 212.7 155.7 210.3Q158 208 161.5 208.8L165 209.7"], ["Gyeongbuk", "Gangwon", "M145 108L147.8 109.3Q150.7 110.7 151.3 108.3Q152 106 155.3 108Q158.7 110 159.3 108.5Q160 107 164 107.5Q168 108 169.2 107Q170.3 106 174.2 108Q178 110 177.5 109Q177 108 181 105.5L185 103"], [null, "Busan", "M154.7 247L157.3 246.7Q160 246.3 161.5 248.3Q163 250.3 165.3 247.7Q167.7 245 169.5 245.8Q171.3 246.7 176.7 238.3L182 230"], ["Busan", "Gyeongnam", "M154.7 247L153.8 244.5Q153 242 158.5 239.5Q164 237 164.7 235.3Q165.3 233.7 168.3 232.3Q171.3 231 171.2 229Q171 227 173.5 226.5L176 226"], ["Ulsan", "Gyeongbuk", "M165 209.7L168.7 206.2Q172.3 202.7 175.7 203.3Q179 204 179.8 206Q180.7 208 182.2 206.5Q183.7 205 186.8 206L190 207"], ["Gyeongnam", "Ulsan", "M165 209.7L164.3 212.7Q163.7 215.7 165.7 215.8Q167.7 216 170.8 219.5Q174 223 175 222.5Q176 222 176 224L176 226"], ["Busan", "Ulsan", "M176 226L177.5 226Q179 226 180.5 228L182 230"], [null, "Ulsan", "M182 230L183.5 225.7Q185 221.3 187.5 220.2Q190 219 190 213L190 207"], ["Gyeongbuk", null, "M185 103L188.5 115.8Q192 128.7 190 133.7Q188 138.7 187 154Q186 169.3 187.5 172.8Q189 176.3 187.5 177.8Q186 179.3 188 181.7Q190 184 193.2 180.7Q196.3 177.3 197.2 179.5Q198 181.7 194 194.3L190 207"], ["Gwangju", "Jeonnam", "M50.4 240.3Q52 241 52 242.7Q52 244.3 50.1 246.2Q48.3 248 44.5 248.5Q40.7 249 38.9 249Q37 249 36.5 247Q36 245 34 245.5Q32 246 31.5 244.8Q31 243.7 32 242.3Q33 241 32.5 240Q32 239 33.5 238.5Q35 238 35.5 236.5Q36 235 37.9 236.5Q39.7 238 43.4 236.5Q47 235 47.9 237.3Q48.7 239.7 50.4 240.3Z"], ["Jeju", null, "M43.9 357Q48 360.7 45.1 365.7Q42.3 370.7 39.1 372.5Q36 374.3 24.5 375.1Q13 376 11.3 377.5Q9.7 379 6.8 375.9Q4 372.7 4 370.7Q4 368.7 8 364.4Q12 360 21.4 357Q30.7 354 35.2 353.6Q39.7 353.3 43.9 357Z"]] };

  window.KoreaStudentsData = {
    C,
    MP,
    MP_PUZZLE,
    MC,
    PR,
    TOT,
    NY,
    DR,
    TS,
    S,
    UNIV_REGIONS,
    UNIV_TYPES,
    UNIV
  };
})();
