import { sanityFetch } from '@/lib/sanity/client'
import SalePopupClient from './SalePopupClient'

interface SalePopupData {
  _id: string
  _rev: string
  title: string
  enabled: boolean
  imageUrl: string
  imageWidth: number
  imageHeight: number
  altText?: string
  redirectUrl?: string
  delay?: number
}

const salePopupQuery = `
  *[_type == "salePopup"]
  | order(_updatedAt desc)[0] {
    _id,
    _rev,
    title,
    enabled,
    "imageUrl": poster.asset->url,
    "imageWidth": poster.asset->metadata.dimensions.width,
    "imageHeight": poster.asset->metadata.dimensions.height,
    altText,
    redirectUrl,
    delay
  }
`

export default async function SalePopup() {
  try {
    const popup = await sanityFetch<SalePopupData | null>({
      query: salePopupQuery,
      params: {},
      revalidate: 60,
    })

    if (!popup?.enabled || !popup.imageUrl) {
      return null
    }

    return (
      <SalePopupClient
        campaignId={popup._rev}
        title={popup.title || 'Special Offer'}
        imageUrl={popup.imageUrl}
        imageWidth={popup.imageWidth || 1199}
        imageHeight={popup.imageHeight || 1312}
        altText={popup.altText || popup.title}
        redirectUrl={popup.redirectUrl || '/category/sale'}
        delay={popup.delay ?? 2}
      />
    )
  } catch (error) {
    console.error('Sale popup fetch failed:', error)

    return null
  }
}