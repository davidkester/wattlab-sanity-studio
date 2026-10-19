import type { DefaultDocumentNodeResolver } from 'sanity/structure'
import { TranslationStatusView } from './components/TranslationStatusView'

// Bij een pagina staat naast "Bewerken" een tabblad "Vertalingen" dat laat zien wat er nog in een taal ontbreekt.
export const defaultDocumentNode: DefaultDocumentNodeResolver = (S, { schemaType }) => {
    if (schemaType === 'page') {
        return S.document().views([
            S.view.form().title('Bewerken'),
            S.view.component(TranslationStatusView).title('Vertalingen'),
        ])
    }
    return S.document().views([S.view.form()])
}
