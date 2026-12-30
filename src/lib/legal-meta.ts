export type LegalMetaDocument = 'privacy' | 'terms';

export const LEGAL_META_DESCRIPTIONS: Record<LegalMetaDocument, Record<string, string>> = {
  privacy: {
    en: 'This policy explains what data Generate Password To Me processes and why. Generated passwords stay in your browser and ad cookies only run after consent.',
    uk: 'Ця політика пояснює, які дані обробляє Generate Password To Me і для чого. Згенеровані паролі залишаються в браузері, рекламні cookie — лише після згоди.',
    es: 'Esta política explica qué datos procesa Generate Password To Me y por qué. Las contraseñas quedan en tu navegador y las cookies requieren consentimiento.',
    fr: 'Cette politique explique quelles données Generate Password To Me traite et pourquoi. Les mots de passe générés restent dans votre navigateur, sans compte.',
    de: 'Diese Richtlinie erklärt, welche Daten Generate Password To Me verarbeitet, warum und welche Wahlmöglichkeiten Sie haben.',
    it: 'Questa informativa spiega quali dati tratta Generate Password To Me e perché. Le password generate restano nel browser e non serve un account.',
    pt: 'Esta política explica quais dados o Generate Password To Me trata e por quê. As senhas geradas ficam no seu navegador e não é preciso conta.',
    ru: 'Эта политика объясняет, какие данные обрабатывает Generate Password To Me и зачем. Сгенерированные пароли остаются в браузере, аккаунт не нужен.',
    zh: '本隐私政策说明 Generate Password To Me 如何处理数据、为何处理及您的选择。生成的密码仅在浏览器本地处理，无需账户，广告 Cookie 仅在同意后使用。',
    ja: 'Generate Password To Me のプライバシーポリシーです。生成したパスワードはブラウザ内で処理され、アカウント不要。広告 Cookie は同意後にのみ使用します。',
    pl: 'Ta polityka wyjaśnia, jakie dane przetwarza Generate Password To Me i dlaczego. Wygenerowane hasła zostają w przeglądarce, konto nie jest potrzebne.',
    vi: 'Chính sách này giải thích Generate Password To Me xử lý dữ liệu nào và vì sao. Mật khẩu được tạo ở lại trình duyệt, không cần tài khoản.',
  },
  terms: {
    en: 'These terms describe how you may use Generate Password To Me. By accessing the site or using the generator, you agree to them.',
    uk: 'Ці умови описують, як можна користуватися Generate Password To Me. Отримуючи доступ до сайту або використовуючи генератор, ви погоджуєтеся з ними.',
    es: 'Estos términos describen cómo puedes usar Generate Password To Me. Al acceder al sitio o usar el generador, los aceptas.',
    fr: 'Ces conditions décrivent l’utilisation de Generate Password To Me. En accédant au site ou en utilisant le générateur, vous les acceptez.',
    de: 'Diese Bedingungen beschreiben die Nutzung von Generate Password To Me. Mit dem Zugriff auf die Website oder der Nutzung des Generators stimmen Sie ihnen zu.',
    it: 'Questi termini descrivono come puoi usare Generate Password To Me. Accedendo al sito o usando il generatore accetti queste condizioni.',
    pt: 'Estes termos descrevem como você pode usar o Generate Password To Me. Ao acessar o site ou usar o gerador, você concorda com eles.',
    ru: 'Эти условия описывают, как можно пользоваться Generate Password To Me. Получая доступ к сайту или используя генератор, вы соглашаетесь с ними.',
    zh: '本条款说明您使用 Generate Password To Me 的规则。访问本站或使用生成器即表示您同意这些条款。使用前请仔细阅读；如不同意，请勿使用本服务。',
    ja: 'Generate Password To Me の利用規約です。サイトの利用方法、禁止事項、知的財産、免責事項、規約の変更について定めています。生成ツールは無料で利用できます。',
    pl: 'Te warunki opisują, jak możesz korzystać z Generate Password To Me. Korzystając ze strony lub generatora, akceptujesz je.',
    vi: 'Các điều khoản này mô tả cách bạn sử dụng Generate Password To Me. Khi truy cập trang hoặc dùng công cụ tạo mật khẩu, bạn đồng ý với chúng.',
  },
};

export function getLegalMetaDescription(locale: string, document: LegalMetaDocument): string {
  return LEGAL_META_DESCRIPTIONS[document][locale] || LEGAL_META_DESCRIPTIONS[document].en;
}
