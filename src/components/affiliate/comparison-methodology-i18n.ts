export interface ComparisonMethodologyCopy {
  title: string;
  body: string;
  updated: string;
  author: string;
  editorialLink: string;
}

const COPY: Record<string, ComparisonMethodologyCopy> = {
  en: {
    title: 'How we evaluated',
    body: 'We reviewed public vendor documentation, pricing pages and independent security guidance on 2026-12-28. We compared NordPass Premium, 1Password and Bitwarden Free on security architecture (encryption and zero-knowledge design), price, supported platforms, account recovery and privacy practices. This is a documentation-based comparison, not a hands-on lab benchmark; prices were checked on 2026-12-28 and change often.',
    updated: 'Reviewed: 2026-12-28',
    author: 'Author: GeneratePasswordTo Editorial Team',
    editorialLink: 'Editorial standards',
  },
  uk: {
    title: 'Як ми оцінювали',
    body: 'Ми проаналізували публічну документацію постачальників, сторінки з цінами та незалежні рекомендації з безпеки станом на 2026-12-28. Ми порівняли NordPass Premium, 1Password і Bitwarden Free за архітектурою безпеки (шифрування та zero-knowledge), ціною, підтримуваними платформами, відновленням акаунта та політиками приватності. Це порівняння за документацією, а не лабораторний тест; ціни перевірено 2026-12-28, вони часто змінюються.',
    updated: 'Перевірено: 2026-12-28',
    author: 'Автор: GeneratePasswordTo Editorial Team',
    editorialLink: 'Редакційні стандарти',
  },
  es: {
    title: 'Cómo lo evaluamos',
    body: 'Revisamos la documentación pública de los proveedores, sus páginas de precios y guías independientes de seguridad el 2026-12-28. Comparamos NordPass Premium, 1Password y Bitwarden Free en arquitectura de seguridad (cifrado y diseño zero-knowledge), precio, plataformas compatibles, recuperación de cuenta y prácticas de privacidad. Es una comparación basada en documentación, no una prueba de laboratorio; los precios se comprobaron el 2026-12-28 y cambian con frecuencia.',
    updated: 'Revisado: 2026-12-28',
    author: 'Autor: GeneratePasswordTo Editorial Team',
    editorialLink: 'Estándares editoriales',
  },
  fr: {
    title: "Notre méthode d'évaluation",
    body: "Nous avons examiné la documentation publique des éditeurs, leurs pages tarifaires et des recommandations de sécurité indépendantes le 2026-12-28. Nous avons comparé NordPass Premium, 1Password et Bitwarden Free sur l'architecture de sécurité (chiffrement et conception zero-knowledge), le prix, les plateformes prises en charge, la récupération de compte et les pratiques de confidentialité. Il s'agit d'une comparaison documentaire, pas d'un test en laboratoire ; les prix ont été vérifiés le 2026-12-28 et changent souvent.",
    updated: 'Vérifié : 2026-12-28',
    author: 'Auteur : GeneratePasswordTo Editorial Team',
    editorialLink: 'Normes éditoriales',
  },
  de: {
    title: 'So haben wir bewertet',
    body: 'Am 2026-12-28 haben wir öffentliche Anbieterdokumentation, Preisseiten und unabhängige Sicherheitsempfehlungen geprüft. Wir verglichen NordPass Premium, 1Password und Bitwarden Free hinsichtlich Sicherheitsarchitektur (Verschlüsselung und Zero-Knowledge-Design), Preis, unterstützter Plattformen, Kontowiederherstellung und Datenschutzpraktiken. Dies ist ein dokumentationsbasierter Vergleich, kein Labortest; die Preise wurden am 2026-12-28 geprüft und ändern sich häufig.',
    updated: 'Geprüft: 2026-12-28',
    author: 'Autor: GeneratePasswordTo Editorial Team',
    editorialLink: 'Redaktionelle Standards',
  },
  it: {
    title: 'Come abbiamo valutato',
    body: "Il 2026-12-28 abbiamo esaminato la documentazione pubblica dei fornitori, le pagine dei prezzi e linee guida indipendenti sulla sicurezza. Abbiamo confrontato NordPass Premium, 1Password e Bitwarden Free per architettura di sicurezza (cifratura e design zero-knowledge), prezzo, piattaforme supportate, recupero dell'account e pratiche di privacy. È un confronto basato sulla documentazione, non un test di laboratorio; i prezzi sono stati verificati il 2026-12-28 e cambiano spesso.",
    updated: 'Verificato: 2026-12-28',
    author: 'Autore: GeneratePasswordTo Editorial Team',
    editorialLink: 'Standard editoriali',
  },
  pt: {
    title: 'Como avaliamos',
    body: 'Em 2026-12-28, revisamos a documentação pública dos fornecedores, páginas de preços e orientações independentes de segurança. Comparamos NordPass Premium, 1Password e Bitwarden Free em arquitetura de segurança (criptografia e design zero-knowledge), preço, plataformas suportadas, recuperação de conta e práticas de privacidade. É uma comparação baseada em documentação, não um teste de laboratório; os preços foram verificados em 2026-12-28 e mudam com frequência.',
    updated: 'Revisado: 2026-12-28',
    author: 'Autor: GeneratePasswordTo Editorial Team',
    editorialLink: 'Padrões editoriais',
  },
  ru: {
    title: 'Как мы оценивали',
    body: 'Мы изучили публичную документацию поставщиков, страницы с ценами и независимые рекомендации по безопасности по состоянию на 2026-12-28. Мы сравнили NordPass Premium, 1Password и Bitwarden Free по архитектуре безопасности (шифрование и zero-knowledge), цене, поддерживаемым платформам, восстановлению аккаунта и политикам конфиденциальности. Это сравнение на основе документации, а не лабораторный тест; цены проверены 2026-12-28 и часто меняются.',
    updated: 'Проверено: 2026-12-28',
    author: 'Автор: GeneratePasswordTo Editorial Team',
    editorialLink: 'Редакционные стандарты',
  },
  zh: {
    title: '我们的评估方法',
    body: '我们于 2026-12-28 查阅了供应商公开文档、价格页面和独立安全指南，并从安全架构（加密与零知识设计）、价格、支持平台、账户恢复和隐私实践五个方面比较了 NordPass Premium、1Password 和 Bitwarden Free。这是基于文档的比较，并非实验室实测；价格核对日期为 2026-12-28，且经常变动。',
    updated: '审核日期：2026-12-28',
    author: '作者：GeneratePasswordTo Editorial Team',
    editorialLink: '编辑标准',
  },
  ja: {
    title: '評価方法',
    body: '2026-12-28 時点で、各ベンダーの公開ドキュメント、料金ページ、独立系のセキュリティガイダンスを確認しました。NordPass Premium、1Password、Bitwarden Free を、セキュリティ設計（暗号化とゼロ知識設計）、価格、対応プラットフォーム、アカウント復旧、プライバシー慣行の観点で比較しています。これはドキュメントに基づく比較であり、ラボでの実機テストではありません。価格は 2026-12-28 に確認したもので、頻繁に変わります。',
    updated: '確認日: 2026-12-28',
    author: '著者: GeneratePasswordTo Editorial Team',
    editorialLink: '編集方針',
  },
  pl: {
    title: 'Jak ocenialiśmy',
    body: 'Dnia 2026-12-28 przeanalizowaliśmy publiczną dokumentację dostawców, strony z cenami i niezależne wytyczne bezpieczeństwa. Porównaliśmy NordPass Premium, 1Password i Bitwarden Free pod kątem architektury bezpieczeństwa (szyfrowanie i projekt zero-knowledge), ceny, obsługiwanych platform, odzyskiwania konta i praktyk prywatności. To porównanie oparte na dokumentacji, a nie test laboratoryjny; ceny sprawdzono 2026-12-28 i często się zmieniają.',
    updated: 'Sprawdzono: 2026-12-28',
    author: 'Autor: GeneratePasswordTo Editorial Team',
    editorialLink: 'Standardy redakcyjne',
  },
  vi: {
    title: 'Cách chúng tôi đánh giá',
    body: 'Ngày 2026-12-28, chúng tôi đã xem xét tài liệu công khai của nhà cung cấp, trang giá và hướng dẫn bảo mật độc lập. Chúng tôi so sánh NordPass Premium, 1Password và Bitwarden Free về kiến trúc bảo mật (mã hóa và thiết kế zero-knowledge), giá, nền tảng hỗ trợ, khôi phục tài khoản và thực hành quyền riêng tư. Đây là so sánh dựa trên tài liệu, không phải kiểm thử trong phòng thí nghiệm; giá được kiểm tra ngày 2026-12-28 và thay đổi thường xuyên.',
    updated: 'Đã xem xét: 2026-12-28',
    author: 'Tác giả: GeneratePasswordTo Editorial Team',
    editorialLink: 'Tiêu chuẩn biên tập',
  },
};

export function getComparisonMethodologyCopy(locale: string): ComparisonMethodologyCopy {
  const normalized = (locale || 'en').trim().toLowerCase().split(/[-_]/)[0];
  return COPY[normalized] || COPY.en;
}
