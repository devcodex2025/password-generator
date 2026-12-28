export const STATS_META_I18N: Record<string, { title: string; description: string }> = {
  en: {
    title: 'Password Security Statistics 2026: Entropy & Crack Time',
    description: 'Original 2026 data: how password length and passphrase word count translate into entropy and crack time, plus 437 real search queries across 11 languages.',
  },
  uk: {
    title: 'Статистика безпеки паролів 2026: ентропія і злам',
    description: 'Оригінальні дані 2026: як довжина пароля та кількість слів у фразі впливають на ентропію й час злому, плюс 437 реальних запитів 11 мовами.',
  },
  es: {
    title: 'Estadísticas de seguridad de contraseñas 2026',
    description: 'Datos originales 2026: cómo la longitud de la contraseña y el número de palabras se traducen en entropía y tiempo de descifrado, más 437 búsquedas reales.',
  },
  fr: {
    title: 'Statistiques de sécurité des mots de passe 2026',
    description: 'Données originales 2026 : longueur et nombre de mots d’une phrase secrète expliquent entropie et temps de craquage, plus 437 recherches réelles.',
  },
  de: {
    title: 'Passwort-Sicherheitsstatistik 2026: Entropie & Crack-Zeit',
    description: 'Originale 2026-Daten: wie Passwortlänge und Passphrase-Wortzahl in Entropie und Crack-Zeit übersetzt werden, plus 437 echte Such-Anfragen in 11 Sprachen.',
  },
  it: {
    title: 'Statistiche di sicurezza delle password 2026',
    description: 'Dati originali 2026: come la lunghezza della password e il numero di parole della passphrase si traducono in entropia e tempo di crack, più 437 query reali.',
  },
  pt: {
    title: 'Estatísticas de segurança de senhas 2026',
    description: 'Dados originais 2026: como o comprimento da senha e o número de palavras na frase se convertem em entropia e tempo de quebra, mais 437 consultas reais.',
  },
  ru: {
    title: 'Статистика безопасности паролей 2026',
    description: 'Оригинальные данные 2026: как длина пароля и число слов в фразе преобразуются в энтропию и время взлома, а также 437 реальных запросов на 11 языках.',
  },
  zh: {
    title: '2026 密码安全统计：熵、破解时间与搜索需求',
    description: '2026 年原始数据：解析密码长度和密码短语词数如何转化为熵值与破解时间，并汇总 11 种语言中的 437 个真实搜索查询及相应的密码安全建议。',
  },
  ja: {
    title: '2026 パスワードセキュリティ統計: エントロピー、クラック時間と検索需要',
    description: '2026 の元データ: パスワード長とパスフレーズ単数がエントロピーとクラック時間にどう変換されるか、そして 11 言語で 437 個の実検索クエリ。',
  },
  pl: {
    title: 'Statystyki bezpieczeństwa haseł 2026',
    description: 'Oryginalne dane 2026: jak długość hasła i liczba słów we frazie przekładają się na entropię i czas złamania, plus 437 realnych zapytań w 11 językach.',
  },
  vi: {
    title: 'Thống kê bảo mật mật khẩu 2026',
    description: 'Dữ liệu gốc năm 2026: độ dài mật khẩu và số từ trong cụm mật khẩu quy đổi thành entropy và thời gian bẻ khóa, cùng 437 truy vấn tìm kiếm thật bằng 11 ngôn ngữ.',
  },
};

export function getStatsMeta(locale: string) {
  return STATS_META_I18N[locale] ?? STATS_META_I18N.en;
}
