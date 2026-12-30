import type { ComponentCode } from "@/types/api";

export interface RecommendationItem {
  title: { id: string; en: string };
  text: { id: string; en: string };
  citation: string;
}

export const RECOMMENDATIONS: Record<ComponentCode, RecommendationItem[]> = {
  C1: [
    {
      title: {
        id: "Relaksasi Otot Progresif",
        en: "Progressive Muscle Relaxation",
      },
      text: {
        id: "Lakukan peregangan ringan atau Progressive Muscle Relaxation (tegangkan lalu lemaskan otot secara bertahap dari kaki ke kepala) sebelum tidur untuk mengurangi ketegangan fisik.",
        en: "Practice light stretching or Progressive Muscle Relaxation (tensing and releasing muscle groups from feet to head) before bed to reduce physical tension.",
      },
      citation:
        "Sulidah, S., et al. (2016). Effectiveness of Progressive Muscle Relaxation (PMR) on sleep quality. Indonesian Journal of Medicine and Health.",
    },
    {
      title: {
        id: "Jurnal Syukur Malam",
        en: "Brief Gratitude Journaling",
      },
      text: {
        id: "Tuliskan 3 hal positif yang terjadi hari ini sebelum tidur guna mengalihkan fokus pikiran dari kecemasan harian.",
        en: "Write down 3 positive events from the day before sleep to shift cognitive focus away from rumination and worry.",
      },
      citation:
        "Jackowska, M., et al. (2016). The impact of a brief gratitude intervention on subjective well-being, biology and sleep. Journal of Health Psychology, 21(10), 2207-2217.",
    },
    {
      title: {
        id: "Rutinitas Pra-Tidur Konsisten",
        en: "Consistent Wind-Down Routine",
      },
      text: {
        id: "Lakukan aktivitas tenang 30-60 menit sebelum tidur seperti mandi air hangat atau membaca buku cetak sebagai penanda waktu istirahat.",
        en: "Perform quiet activities 30-60 minutes before bedtime, such as taking a warm shower or reading print material, to cue sleep onset.",
      },
      citation:
        "Irish, L. A., et al. (2015). The role of sleep hygiene in promoting public health. Sleep Medicine Reviews, 22, 23-36.",
    },
  ],
  C2: [
    {
      title: {
        id: "Aturan Kontrol Stimulus 20 Menit",
        en: "20-Minute Stimulus Control Rule",
      },
      text: {
        id: "Jika belum tertidur dalam sekitar 20 menit, tinggalkan tempat tidur sementara dan lakukan aktivitas tenang dengan cahaya redup hingga kantuk muncul kembali.",
        en: "If unable to fall asleep after roughly 20 minutes, leave the bed briefly and do a quiet, dim-light activity until drowsy.",
      },
      citation:
        "Bootzin, R. R. (1972). Stimulus control treatment for insomnia. Proceedings of the American Psychological Association, 7, 395-396.",
    },
    {
      title: {
        id: "Daftar Tugas Sebelum Tidur",
        en: "Bedtime To-Do List Writing",
      },
      text: {
        id: "Catat daftar tugas untuk keesokan hari sekitar 1 jam sebelum tidur agar pikiran tidak terus mengulang pekerjaan yang belum selesai saat berbaring.",
        en: "Write a specific to-do list for the next day about 1 hour before bed to offload unfinished tasks and shorten sleep onset latency.",
      },
      citation:
        "Scullin, M. K., et al. (2018). The effects of bedtime writing on difficulty falling asleep. Journal of Experimental Psychology, 147(1), 139-146.",
    },
    {
      title: {
        id: "Batasi Paparan Cahaya Biru",
        en: "Reduce Evening Blue Light",
      },
      text: {
        id: "Hentikan penggunaan ponsel, laptop, dan televisi setidaknya 1 jam sebelum tidur karena cahaya layar dapat menekan sekresi melatonin.",
        en: "Avoid bright phone, laptop, and TV screens for at least 1 hour before bedtime to limit melatonin suppression.",
      },
      citation:
        "Shechter, A., et al. (2018). Blocking nocturnal blue light for insomnia: A randomized controlled trial. Journal of Psychiatric Research, 96, 196-202.",
    },
  ],
  C3: [
    {
      title: {
        id: "Jadwal Tidur dan Bangun Tetap",
        en: "Fixed Sleep and Wake Schedule",
      },
      text: {
        id: "Pertahankan jam tidur dan bangun yang konsisten setiap hari, termasuk akhir pekan, untuk menjaga kestabilan ritme sirkadian.",
        en: "Maintain consistent bed and wake times every day, including weekends, to stabilize circadian alignment.",
      },
      citation:
        "Kang, J. H., & Chen, S. C. (2009). Effects of an irregular bedtime schedule on sleep quality. BMC Public Health, 9, 62.",
    },
    {
      title: {
        id: "Aktivitas Aerobik Ringan Teratur",
        en: "Regular Aerobic Physical Activity",
      },
      text: {
        id: "Lakukan aktivitas aerobik ringan seperti jalan cepat minimal 30 menit per hari, namun hindari latihan intens 2 jam sebelum waktu tidur.",
        en: "Engage in at least 30 minutes of moderate aerobic activity daily, avoiding vigorous exercise within 2 hours of bedtime.",
      },
      citation:
        "Kredlow, M. A., et al. (2015). The effects of physical activity on sleep: a meta-analytic review. Journal of Behavioral Medicine, 38(3), 427-449.",
    },
    {
      title: {
        id: "Prioritaskan Target Durasi 7-8 Jam",
        en: "Protect a 7-8 Hour Sleep Window",
      },
      text: {
        id: "Atur pengingat waktu persiapan tidur agar total durasi tidur malam tetap berada dalam rentang rekomendasi 7-8 jam.",
        en: "Set a wind-down reminder so your scheduled nightly sleep opportunity reliably reaches the 7-8 hour target range.",
      },
      citation:
        "Hirshkowitz, M., et al. (2015). National Sleep Foundation's sleep time duration recommendations. Sleep Health, 1(1), 40-43.",
    },
  ],
  C4: [
    {
      title: {
        id: "Tempat Tidur Khusus untuk Tidur",
        en: "Reserve the Bed for Sleep",
      },
      text: {
        id: "Gunakan tempat tidur hanya untuk tidur dan relaksasi. Hindari belajar, makan, atau bekerja dengan laptop di atas kasur.",
        en: "Keep the bed strictly associated with sleep and rest rather than studying, eating, or working on a laptop.",
      },
      citation:
        "Spielman, A. J., Saskin, P., & Thorpy, M. J. (1987). Treatment of chronic insomnia by restriction of time in bed. Sleep, 10(1), 45-56.",
    },
    {
      title: {
        id: "Selaraskan Waktu Berbaring",
        en: "Align Time in Bed With Actual Sleep",
      },
      text: {
        id: "Hindari berbaring terjaga terlalu lama di kasur agar rasio antara durasi tidur aktual dan waktu di tempat tidur tetap di atas 85%.",
        en: "Limit excess time spent awake in bed so the ratio of actual sleep to time in bed trends toward 85% or higher.",
      },
      citation:
        "Bootzin, R. R., & Perlis, M. L. (2011). Stimulus control therapy. Behavioral Treatments for Sleep Disorders, 21-30.",
    },
    {
      title: {
        id: "Batasi Durasi Tidur Siang",
        en: "Cap Daytime Nap Duration",
      },
      text: {
        id: "Jika perlu tidur siang, batasi maksimal 20 menit agar tekanan tidur (sleep drive) pada malam hari tetap terjaga.",
        en: "If napping is needed, keep it under 20 minutes so nighttime sleep pressure remains intact.",
      },
      citation:
        "Dutheil, F., et al. (2021). Effects of a Short Daytime Nap on Cognitive Performance. Int J Environ Res Public Health, 18(19).",
    },
  ],
  C5: [
    {
      title: {
        id: "Atur Lingkungan Kamar Gelap & Sejuk",
        en: "Dark, Quiet, and Cool Environment",
      },
      text: {
        id: "Pastikan kamar tidur minim cahaya, tenang, dan bersuhu sejuk (sekitar 18-22 C) untuk meminimalkan terbangun di malam hari.",
        en: "Keep the bedroom dark, quiet, and cool (roughly 18-22 C) to reduce nighttime awakenings.",
      },
      citation:
        "Litton, E., et al. (2016). The efficacy of earplugs as a sleep hygiene strategy. Critical Care Medicine, 44(5), 992-999.",
    },
    {
      title: {
        id: "Kelola Asupan Cairan Malam",
        en: "Manage Late Evening Fluid Intake",
      },
      text: {
        id: "Kurangi konsumsi cairan dalam jumlah besar 2 jam sebelum tidur guna menurunkan frekuensi terbangun karena kebutuhan buang air kecil.",
        en: "Taper heavy fluid intake within 2 hours of bedtime to reduce awakenings for bathroom trips.",
      },
      citation:
        "Bohra, A., & Bhuta, P. (2018). Nocturia: Causes, consequences, and management. Australian Journal of General Practice.",
    },
    {
      title: {
        id: "Atur Waktu Konsumsi Kafein",
        en: "Limit Afternoon Caffeine and Alcohol",
      },
      text: {
        id: "Hindari kafein setelah pukul 14.00 dan hindari alkohol sebelum tidur karena keduanya dapat memecah siklus tidur dalam.",
        en: "Avoid caffeine in the afternoon/evening and avoid alcohol near bedtime to prevent fragmented sleep architecture.",
      },
      citation:
        "Drake, C., et al. (2013). Caffeine effects on sleep taken 0, 3, or 6 hours before going to bed. Journal of Clinical Sleep Medicine, 9(11), 1195-1200.",
    },
  ],
  C6: [
    {
      title: {
        id: "Konsultasi Penurunan Dosis Bertahap",
        en: "Supervised Gradual Tapering",
      },
      text: {
        id: "Jangan menghentikan obat tidur resep secara mendadak. Diskusikan rencana penurunan dosis bertahap bersama dokter.",
        en: "Do not discontinue prescribed sleep medication abruptly. Discuss a supervised tapering plan with a clinician.",
      },
      citation:
        "Pottie, K., et al. (2018). Deprescribing benzodiazepine receptor agonists: Evidence-based clinical practice guideline. Canadian Family Physician, 64(5), 339-351.",
    },
    {
      title: {
        id: "Pendekatan Perilaku (CBT-I)",
        en: "Prioritize Behavioral Therapy (CBT-I)",
      },
      text: {
        id: "Gunakan strategi perubahan perilaku tidur sebagai fondasi penanganan jangka panjang dibandingkan ketergantungan pada obat.",
        en: "Use structured behavioral sleep strategies (CBT-I) as the long-term primary approach alongside medical guidance.",
      },
      citation:
        "Sateia, M. J., et al. (2017). Clinical practice guideline for the pharmacologic treatment of chronic insomnia in adults. Journal of Clinical Sleep Medicine, 13(2), 307-349.",
    },
    {
      title: {
        id: "Pahami Efek Toleransi Obat",
        en: "Review Long-Term Medication Effects",
      },
      text: {
        id: "Penggunaan obat tidur berulang dapat memicu toleransi dan mengubah struktur alami tidur. Evaluasi kebutuhan secara berkala dengan tenaga medis.",
        en: "Repeated sleep medication use can reduce effectiveness over time and alter natural sleep staging. Review ongoing use regularly with a doctor.",
      },
      citation:
        "Reeve, E., et al. (2017). Deprescribing benzodiazepine receptor agonists. PLoS One.",
    },
  ],
  C7: [
    {
      title: {
        id: "Paparan Cahaya Matahari Pagi",
        en: "Morning Natural Light Exposure",
      },
      text: {
        id: "Dapatkan paparan sinar matahari pagi selama 15-30 menit setelah bangun untuk memperkuat jam biologis dan meningkatkan kewaspadaan siang hari.",
        en: "Seek 15-30 minutes of natural morning light soon after waking to anchor circadian rhythm and boost alertness.",
      },
      citation:
        "Terman, M., & Terman, J. S. (2005). Light therapy for seasonal and nonseasonal depression. CNS Spectrums, 10(8), 647-663.",
    },
    {
      title: {
        id: "Tidur Siang Singkat Terukur",
        en: "Strategic Short Nap",
      },
      text: {
        id: "Saat rasa kantuk berat mengganggu konsentrasi, ambil tidur siang singkat 10-20 menit sebelum pukul 15.00 untuk memulihkan fokus.",
        en: "When fatigue impairs daytime focus, take a brief 10-20 minute nap before 15:00 to restore alertness without night disruption.",
      },
      citation:
        "Milner, C. E., & Cote, K. A. (2009). Benefits of napping in healthy adults. Journal of Sleep Research, 18(2), 272-281.",
    },
    {
      title: {
        id: "Jeda Gerak Aktif",
        en: "Short Active Breaks",
      },
      text: {
        id: "Hindari duduk statis terlalu lama saat kuliah atau belajar. Lakukan peregangan singkat atau berjalan kaki ringan untuk menjaga energi.",
        en: "Break up long sedentary study blocks with brief walking or stretching intervals to counteract daytime sluggishness.",
      },
      citation:
        "Kline, C. E. (2014). The bidirectional relationship between exercise and sleep. American Journal of Lifestyle Medicine.",
    },
  ],
};
