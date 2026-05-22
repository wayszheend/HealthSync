/**
 * HealthSync - Static Health Articles Data
 */

const healthArticles = {
  bmi: [
    {
      id: 1,
      title: 'Apa itu BMI?',
      category: 'bmi',
      content:
        'BMI (Body Mass Index) atau Indeks Massa Tubuh adalah ukuran yang digunakan untuk menilai apakah berat badan seseorang proporsional dengan tinggi badannya. BMI dihitung dengan rumus: BMI = Berat Badan (kg) / Tinggi Badan (m)². BMI merupakan alat skrining yang sederhana, murah, dan mudah digunakan untuk mengidentifikasi masalah berat badan pada orang dewasa.',
    },
    {
      id: 2,
      title: 'Klasifikasi BMI menurut WHO',
      category: 'bmi',
      content:
        'Menurut World Health Organization (WHO), klasifikasi BMI adalah: Kurus (Underweight): BMI < 18.5, Normal: BMI 18.5 - 24.9, Kelebihan Berat (Overweight): BMI 25.0 - 29.9, Obesitas: BMI ≥ 30.0. Penting untuk diingat bahwa BMI tidak mengukur lemak tubuh secara langsung dan mungkin tidak akurat untuk atlet atau orang dengan massa otot tinggi.',
    },
    {
      id: 3,
      title: 'Tips Menjaga BMI Normal',
      category: 'bmi',
      content:
        'Untuk menjaga BMI dalam rentang normal: 1) Konsumsi makanan bergizi seimbang dengan porsi yang tepat, 2) Lakukan aktivitas fisik minimal 150 menit per minggu, 3) Hindari makanan tinggi gula dan lemak jenuh, 4) Minum air putih yang cukup (minimal 8 gelas per hari), 5) Tidur yang cukup 7-9 jam per malam, 6) Kelola stres dengan baik melalui meditasi atau hobi.',
    },
  ],

  jam_tidur: [
    {
      id: 4,
      title: 'Mengapa Tidur Penting?',
      category: 'jam_tidur',
      content:
        'Tidur merupakan kebutuhan biologis vital yang memungkinkan tubuh melakukan perbaikan sel, konsolidasi memori, dan pengaturan hormon. Orang dewasa membutuhkan 7-9 jam tidur per malam menurut National Sleep Foundation. Kurang tidur kronis dapat meningkatkan risiko penyakit jantung, diabetes tipe 2, obesitas, dan gangguan mental seperti depresi.',
    },
    {
      id: 5,
      title: 'Bahaya Kurang Tidur',
      category: 'jam_tidur',
      content:
        'Kurang tidur (< 7 jam) memiliki dampak serius: 1) Menurunkan daya tahan tubuh, 2) Mengganggu konsentrasi dan memori, 3) Meningkatkan risiko kecelakaan, 4) Memicu kenaikan berat badan karena hormon lapar (ghrelin) meningkat, 5) Meningkatkan risiko penyakit kardiovaskular, 6) Mempercepat penuaan kulit. Bahkan satu malam kurang tidur sudah berdampak pada performa kognitif keesokan harinya.',
    },
    {
      id: 6,
      title: 'Tips Meningkatkan Kualitas Tidur',
      category: 'jam_tidur',
      content:
        'Cara meningkatkan kualitas tidur: 1) Tetapkan jadwal tidur dan bangun yang konsisten, 2) Hindari kafein 6 jam sebelum tidur, 3) Matikan layar gadget 1 jam sebelum tidur, 4) Buat kamar tidur gelap, sejuk, dan tenang, 5) Olahraga teratur tapi hindari olahraga berat menjelang tidur, 6) Hindari makan berat 2-3 jam sebelum tidur, 7) Praktikkan relaksasi seperti napas dalam atau meditasi sebelum tidur.',
    },
  ],

  detak_jantung: [
    {
      id: 7,
      title: 'Range Normal Detak Jantung',
      category: 'detak_jantung',
      content:
        'Detak jantung normal saat istirahat untuk orang dewasa adalah 60-100 bpm (beats per minute). Atlet yang terlatih mungkin memiliki detak jantung istirahat yang lebih rendah, sekitar 40-60 bpm, yang menunjukkan efisiensi jantung yang baik. Detak jantung bisa meningkat saat berolahraga, stres, atau mengonsumsi kafein.',
    },
    {
      id: 8,
      title: 'Bradikardia dan Takikardia',
      category: 'detak_jantung',
      content:
        'Bradikardia adalah kondisi detak jantung terlalu lambat (<60 bpm). Bisa normal pada atlet, tapi bisa juga menandakan masalah pada sistem kelistrikan jantung. Takikardia adalah kondisi detak jantung terlalu cepat (>100 bpm saat istirahat). Bisa disebabkan oleh stres, kafein, demam, anemia, atau masalah jantung. Segera konsultasi dokter jika mengalami gejala seperti pusing, sesak napas, atau nyeri dada.',
    },
    {
      id: 9,
      title: 'Menjaga Kesehatan Jantung',
      category: 'detak_jantung',
      content:
        'Tips menjaga kesehatan jantung: 1) Olahraga kardio rutin (jalan cepat, berenang, bersepeda), 2) Makan makanan sehat untuk jantung (ikan salmon, oat, kacang-kacangan), 3) Hindari merokok, 4) Batasi alkohol, 5) Kelola stres, 6) Periksa kesehatan jantung secara rutin, 7) Tidur cukup, 8) Jaga berat badan ideal.',
    },
  ],

  tips_sehat: [
    {
      id: 10,
      title: 'Pola Makan Sehat',
      category: 'tips_sehat',
      content:
        'Panduan pola makan sehat: 1) Isi setengah piring dengan sayur dan buah, 2) Pilih karbohidrat kompleks (nasi merah, gandum utuh), 3) Konsumsi protein yang cukup (ikan, ayam tanpa kulit, tahu/tempe), 4) Batasi gula tambahan (<25 gram/hari), 5) Kurangi makanan olahan dan cepat saji, 6) Makan teratur 3x sehari dengan snack sehat, 7) Minum air putih 2-3 liter per hari.',
    },
    {
      id: 11,
      title: 'Pentingnya Olahraga Rutin',
      category: 'tips_sehat',
      content:
        'WHO merekomendasikan orang dewasa melakukan: 1) Aktivitas fisik sedang minimal 150-300 menit/minggu, ATAU 2) Aktivitas fisik berat minimal 75-150 menit/minggu. Manfaat olahraga rutin: meningkatkan kesehatan jantung, mengontrol berat badan, memperkuat tulang dan otot, meningkatkan kesehatan mental, mengurangi risiko penyakit kronis, dan meningkatkan kualitas tidur.',
    },
    {
      id: 12,
      title: 'Istirahat dan Kesehatan Mental',
      category: 'tips_sehat',
      content:
        'Istirahat yang cukup sangat penting: 1) Tidur 7-9 jam per malam untuk orang dewasa, 2) Jaga jadwal tidur yang konsisten, 3) Hindari layar gadget 1 jam sebelum tidur, 4) Buat suasana kamar yang nyaman dan gelap. Untuk kesehatan mental: 1) Luangkan waktu untuk hobi, 2) Jaga hubungan sosial yang positif, 3) Praktikkan mindfulness atau meditasi, 4) Jangan ragu mencari bantuan profesional jika dibutuhkan.',
    },
  ],
};

export default healthArticles;
