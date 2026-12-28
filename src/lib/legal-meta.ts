import { LEGAL_COPY } from './legal-i18n';

export type LegalMetaDocument = 'privacy' | 'terms';

export const LEGAL_META_DESCRIPTIONS: Record<LegalMetaDocument, Record<string, string>> = {
  privacy: {
    zh: '本隐私政策说明 Generate Password To Me 如何处理数据、为何处理及您的选择。生成的密码仅在浏览器本地处理，无需账户，广告 Cookie 仅在同意后使用。',
    ja: 'Generate Password To Me のプライバシーポリシーです。生成したパスワードはブラウザ内で処理され、アカウント不要。広告 Cookie は同意後にのみ使用します。',
  },
  terms: {
    zh: '本条款说明您使用 Generate Password To Me 的规则。访问本站或使用生成器即表示您同意这些条款。使用前请仔细阅读；如不同意，请勿使用本服务。',
    ja: 'Generate Password To Me の利用規約です。サイトの利用方法、禁止事項、知的財産、免責事項、規約の変更について定めています。生成ツールは無料で利用できます。',
  },
};

export function getLegalMetaDescription(locale: string, document: LegalMetaDocument): string {
  const isCjk = locale === 'zh' || locale === 'ja';
  if (isCjk) {
    const description = LEGAL_META_DESCRIPTIONS[document][locale];
    if (description) return description;
  }
  const copy = LEGAL_COPY[locale] ?? LEGAL_COPY.en;
  return copy[document].intro.slice(0, 158);
}
