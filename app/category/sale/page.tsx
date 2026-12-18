import type { Metadata } from 'next'
import Link from 'next/link'
import MainLayout from '@/components/layout/MainLayout'
import CategoryPageClient from '@/components/category/CategoryPageClient'

import { sanityFetch } from '@/lib/sanity/client'
import { productsQuery } from '@/lib/sanity/queries'
import { getImageUrl } from '@/lib/sanity/image'

import {
  sanityProductToLegacy,
  type SanityProduct,
  type LegacyProduct,
} from '@/lib/sanity/types'

export const revalidate = 60

// SEO Metadata

export const metadata: Metadata = {
  title: 'Stock Clearance Sale | Little Chiku',

  description:
    'Shop the Little Chiku stock clearance sale. Discover special prices on handblock kids and home essentials, towels, bathrobes, bags, bedding and more.',

  alternates: {
    canonical: 'https://littlechiku.com/category/sale',
  },

  openGraph: {
    title: 'Stock Clearance Sale | Little Chiku',

    description:
      'Shop selected Little Chiku products at special clearance prices.',

    url: 'https://littlechiku.com/category/sale',

    siteName: 'Little Chiku',

    type: 'website',
  },

  twitter: {
    card: 'summary_large_image',

    title: 'Stock Clearance Sale | Little Chiku',

    description:
      'Discover special prices on selected Little Chiku products.',
  },
}

// Fetch Sale Products

async function getSaleProducts(): Promise<LegacyProduct[]> {
  const products = await sanityFetch<SanityProduct[]>({
    query: productsQuery,
    params: {},
    revalidate: 60,
  })

  return (products ?? [])
    .filter((product) => product.badge === 'sale')
    .map((product) => ({
      ...sanityProductToLegacy(
        product,
        getImageUrl(product.mainImage)
      ),

      isSale: true,

      isNew: product.newArrival === true,

      isBestseller: false,

      outOfStock: product.outOfStock ?? false,
    }))
}

// Generate Category Filters

function getSaleCategories(products: LegacyProduct[]) {
  const categoryMap = new Map<
    string,
    {
      name: string
      subcategories: Set<string>
    }
  >()

  products.forEach((product) => {
    const slug = product.categorySlug

    if (!slug || slug === 'all' || !product.category) {
      return
    }

    if (!categoryMap.has(slug)) {
      categoryMap.set(slug, {
        name: product.category,
        subcategories: new Set<string>(),
      })
    }

    const category = categoryMap.get(slug)

    if (product.subcategory) {
      category?.subcategories.add(product.subcategory)
    }
  })

  return Array.from(categoryMap.entries())
    .map(([slug, category]) => ({
      slug,

      name: category.name,

      subcategories: Array.from(
        category.subcategories
      ).sort(),
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

// Sale Page

export default async function SalePage() {
  const saleProducts = await getSaleProducts()

  const categoryList = getSaleCategories(saleProducts)

  const productCount = saleProducts.length

  return (
  <MainLayout>
    {productCount > 0 ? (
      <CategoryPageClient
        slug="all"
        initialProducts={saleProducts}
        categoryList={categoryList}
        currentCategorySubcategories={[]}
        bannerTitle="Stock Clearance Sale"
      />
    ) : (
      <section className="py-20 text-center">
        <h2 className="text-2xl font-bold">
          No Sale Products Right Now
        </h2>

        <Link
          href="/category/all"
          className="mt-5 inline-block rounded-full bg-[#4FBDBA] px-6 py-3 font-bold text-white"
        >
          Explore All Products
        </Link>
      </section>
    )}
  </MainLayout>
)
}