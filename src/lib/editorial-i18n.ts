export interface EditorialCopy {
  title: string;
  body: string;
  contactPrompt: string;
}

const COPY: Record<string, EditorialCopy> = {
  en: {
    title: 'Editorial standards',
    body: 'Guides and comparisons on this site are prepared by the GeneratePasswordTo Editorial Team from public primary sources such as NIST, OWASP, PCI SSC, CISA, the EFF and Have I Been Pwned. Each guide lists the sources it relies on and the date it was last updated. Before publishing or updating an article we check its statements against those sources; we do not invent test results, ratings or credentials. When a source changes or a reader reports an error, we correct the article and update its date.',
    contactPrompt: 'Corrections and editorial questions:',
  },
  uk: {
    title: 'Редакційні стандарти',
    body: 'Гайди та порівняння на цьому сайті готує редакційна команда GeneratePasswordTo Editorial Team на основі публічних першоджерел, зокрема NIST, OWASP, PCI SSC, CISA, EFF і Have I Been Pwned. Кожен гайд містить перелік використаних джерел і дату останнього оновлення. Перед публікацією або оновленням статті ми звіряємо її твердження з цими джерелами; ми не вигадуємо результатів тестувань, оцінок чи кваліфікацій. Коли джерело змінюється або читач повідомляє про помилку, ми виправляємо статтю й оновлюємо дату.',
    contactPrompt: 'Виправлення та редакційні питання:',
  },
  es: {
    title: 'Estándares editoriales',
    body: 'Las guías y comparativas de este sitio las prepara el GeneratePasswordTo Editorial Team a partir de fuentes primarias públicas como NIST, OWASP, PCI SSC, CISA, EFF y Have I Been Pwned. Cada guía enumera las fuentes que utiliza y la fecha de su última actualización. Antes de publicar o actualizar un artículo comprobamos sus afirmaciones con esas fuentes; no inventamos resultados de pruebas, valoraciones ni credenciales. Si una fuente cambia o un lector informa de un error, corregimos el artículo y actualizamos su fecha.',
    contactPrompt: 'Correcciones y preguntas editoriales:',
  },
  fr: {
    title: 'Normes éditoriales',
    body: "Les guides et comparatifs de ce site sont préparés par l'équipe éditoriale GeneratePasswordTo Editorial Team à partir de sources primaires publiques telles que NIST, OWASP, PCI SSC, CISA, EFF et Have I Been Pwned. Chaque guide indique les sources utilisées et sa date de dernière mise à jour. Avant de publier ou de mettre à jour un article, nous vérifions ses affirmations par rapport à ces sources ; nous n'inventons pas de résultats de tests, de notes ni de qualifications. Si une source change ou qu'un lecteur signale une erreur, nous corrigeons l'article et mettons à jour sa date.",
    contactPrompt: 'Corrections et questions éditoriales :',
  },
  de: {
    title: 'Redaktionelle Standards',
    body: 'Leitfäden und Vergleiche auf dieser Website werden vom GeneratePasswordTo Editorial Team auf Basis öffentlicher Primärquellen wie NIST, OWASP, PCI SSC, CISA, EFF und Have I Been Pwned erstellt. Jeder Leitfaden nennt die verwendeten Quellen und das Datum der letzten Aktualisierung. Vor der Veröffentlichung oder Aktualisierung prüfen wir die Aussagen eines Artikels anhand dieser Quellen; Testergebnisse, Bewertungen oder Qualifikationen erfinden wir nicht. Ändert sich eine Quelle oder meldet ein Leser einen Fehler, korrigieren wir den Artikel und aktualisieren das Datum.',
    contactPrompt: 'Korrekturen und redaktionelle Fragen:',
  },
  it: {
    title: 'Standard editoriali',
    body: "Le guide e i confronti di questo sito sono preparati dal GeneratePasswordTo Editorial Team sulla base di fonti primarie pubbliche come NIST, OWASP, PCI SSC, CISA, EFF e Have I Been Pwned. Ogni guida elenca le fonti utilizzate e la data dell'ultimo aggiornamento. Prima di pubblicare o aggiornare un articolo verifichiamo le sue affermazioni rispetto a tali fonti; non inventiamo risultati di test, valutazioni o qualifiche. Se una fonte cambia o un lettore segnala un errore, correggiamo l'articolo e aggiorniamo la data.",
    contactPrompt: 'Correzioni e domande editoriali:',
  },
  pt: {
    title: 'Padrões editoriais',
    body: 'Os guias e comparações deste site são preparados pela GeneratePasswordTo Editorial Team com base em fontes primárias públicas como NIST, OWASP, PCI SSC, CISA, EFF e Have I Been Pwned. Cada guia lista as fontes utilizadas e a data da última atualização. Antes de publicar ou atualizar um artigo, verificamos suas afirmações em relação a essas fontes; não inventamos resultados de testes, avaliações ou qualificações. Se uma fonte mudar ou um leitor relatar um erro, corrigimos o artigo e atualizamos a data.',
    contactPrompt: 'Correções e dúvidas editoriais:',
  },
  ru: {
    title: 'Редакционные стандарты',
    body: 'Руководства и сравнения на этом сайте готовит редакционная команда GeneratePasswordTo Editorial Team на основе публичных первоисточников, включая NIST, OWASP, PCI SSC, CISA, EFF и Have I Been Pwned. Каждое руководство перечисляет использованные источники и дату последнего обновления. Перед публикацией или обновлением статьи мы сверяем её утверждения с этими источниками; мы не выдумываем результаты тестов, оценки или квалификации. Если источник меняется или читатель сообщает об ошибке, мы исправляем статью и обновляем дату.',
    contactPrompt: 'Исправления и редакционные вопросы:',
  },
  zh: {
    title: '编辑标准',
    body: '本网站的指南和比较文章由 GeneratePasswordTo Editorial Team 编写，依据 NIST、OWASP、PCI SSC、CISA、EFF 和 Have I Been Pwned 等公开一手资料。每篇指南都会列出所依据的来源和最后更新日期。在发布或更新文章前，我们会对照这些来源核对其中的陈述；我们不会编造测试结果、评分或资质。当来源发生变化或读者报告错误时，我们会更正文章并更新日期。',
    contactPrompt: '更正与编辑咨询：',
  },
  ja: {
    title: '編集基準',
    body: '当サイトのガイドと比較記事は、GeneratePasswordTo Editorial Team が NIST、OWASP、PCI SSC、CISA、EFF、Have I Been Pwned などの公開一次資料に基づいて作成しています。各ガイドには参照した情報源と最終更新日を記載しています。公開または更新前に、記事の記述をこれらの情報源と照合します。テスト結果、評価、資格を捏造することはありません。情報源が変わった場合や読者から誤りの報告を受けた場合は、記事を訂正し日付を更新します。',
    contactPrompt: '訂正および編集に関するお問い合わせ:',
  },
  pl: {
    title: 'Standardy redakcyjne',
    body: 'Poradniki i porównania na tej stronie przygotowuje zespół GeneratePasswordTo Editorial Team na podstawie publicznych źródeł pierwotnych, takich jak NIST, OWASP, PCI SSC, CISA, EFF i Have I Been Pwned. Każdy poradnik wymienia wykorzystane źródła i datę ostatniej aktualizacji. Przed publikacją lub aktualizacją artykułu weryfikujemy jego twierdzenia względem tych źródeł; nie wymyślamy wyników testów, ocen ani kwalifikacji. Gdy źródło się zmienia lub czytelnik zgłosi błąd, poprawiamy artykuł i aktualizujemy datę.',
    contactPrompt: 'Poprawki i pytania redakcyjne:',
  },
  vi: {
    title: 'Tiêu chuẩn biên tập',
    body: 'Các hướng dẫn và so sánh trên trang này được GeneratePasswordTo Editorial Team chuẩn bị dựa trên các nguồn sơ cấp công khai như NIST, OWASP, PCI SSC, CISA, EFF và Have I Been Pwned. Mỗi hướng dẫn liệt kê các nguồn đã dùng và ngày cập nhật gần nhất. Trước khi xuất bản hoặc cập nhật bài viết, chúng tôi đối chiếu các tuyên bố với những nguồn này; chúng tôi không bịa kết quả kiểm thử, xếp hạng hay chứng chỉ. Khi nguồn thay đổi hoặc người đọc báo lỗi, chúng tôi sửa bài và cập nhật ngày.',
    contactPrompt: 'Đính chính và câu hỏi biên tập:',
  },
};

export function getEditorialCopy(locale: string): EditorialCopy {
  const normalized = (locale || 'en').trim().toLowerCase().split(/[-_]/)[0];
  return COPY[normalized] || COPY.en;
}
