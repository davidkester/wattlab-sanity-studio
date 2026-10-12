export type ArticleFile = {
    asset: {
        url: string
        originalFilename: string
        mimeType: string
        size: number
    }
}

export type ArticleImage = {
    image: {
        asset: {
            _id: string
            url: string
            metadata: { lqip?: string; dimensions?: { width: number; height: number } }
        }
    }
    captionType?: {
        caption?: string
        altText?: string
    }[]
}

export type Article = {
    title: string
    type: string
    intro?: string
    slug: { current: string }
    language?: string
    publishedAt: string
    mainImage?: ArticleImage
    sharedImages?: ArticleImage[]
    files?: ArticleFile[]
    body: any[]
}
