'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { X } from 'lucide-react'

interface SalePopupClientProps {
  campaignId: string
  title: string
  imageUrl: string
  imageWidth: number
  imageHeight: number
  altText: string
  redirectUrl: string
  delay: number
}

export default function SalePopupClient({
  campaignId,
  title,
  imageUrl,
  imageWidth,
  imageHeight,
  altText,
  redirectUrl,
  delay,
}: SalePopupClientProps) {
  const pathname = usePathname()

  const dialogRef = useRef<HTMLDialogElement>(null)

  const storageKey = `little-chiku-popup-${campaignId}`

  const safeUrl =
    redirectUrl.startsWith('/') &&
    !redirectUrl.startsWith('//') &&
    !redirectUrl.includes('\\') &&
    !/[\s\u0000-\u001f]/.test(redirectUrl)
      ? redirectUrl
      : '/category/sale'

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog || !pathname) return

    const excludedPaths = [
      '/category/sale',
      '/cart',
      '/checkout',
      '/payment',
      '/studio',
    ]

    const isExcluded = excludedPaths.some(
      (path) =>
        pathname === path ||
        pathname.startsWith(path + '/')
    )

    if (isExcluded) return

    try {
      if (sessionStorage.getItem(storageKey)) {
        return
      }
    } catch {
      // Storage unavailable
    }

    const timer = window.setTimeout(() => {
      if (!dialog.isConnected || dialog.open) return

      dialog.showModal()

      try {
        sessionStorage.setItem(storageKey, 'shown')
      } catch {
        // Storage unavailable
      }
    }, Math.max(0, delay) * 1000)

    return () => {
      window.clearTimeout(timer)

      if (dialog.open) {
        dialog.close()
      }
    }
  }, [pathname, delay, storageKey])

  function handleClose() {
    dialogRef.current?.close()
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-label={title}
        className="
          little-chiku-sale-popup
          fixed
          inset-0
          m-auto
          overflow-visible
          border-0
          bg-transparent
          p-0
          outline-none
        "
        style={{
          width: `min(90vw, 520px, ${
            82 * (imageWidth / imageHeight)
          }dvh)`,
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            handleClose()
          }
        }}
      >
        <div className="relative w-full rounded-2xl shadow-2xl">

          {/* Close Button */}

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close popup"
            className="
              absolute
              -right-2
              -top-2
              z-50
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-full
              bg-white
              text-[#252525]
              shadow-xl
              transition-all
              duration-300
              hover:rotate-90
              hover:bg-[#950D32]
              hover:text-white
              md:-right-3
              md:-top-3
              md:h-11
              md:w-11
              cursor-pointer
            "
          >
            <X size={22} strokeWidth={2.2} />
          </button>

          {/* Poster Image */}

          <Link
            href={safeUrl}
            onClick={handleClose}
            className="
              relative
              block
              w-full
              cursor-pointer
              overflow-hidden
              rounded-2xl
              bg-white
            "
          >
            <Image
              src={imageUrl}
              alt={altText || title}
              width={imageWidth}
              height={imageHeight}
              unoptimized
              loading="eager"
              className="block h-auto w-full object-contain"
            />
          </Link>

        </div>
      </dialog>

      <style>{`
        .little-chiku-sale-popup::backdrop {
          background: rgba(10, 15, 20, 0.50);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        .little-chiku-sale-popup[open] {
          animation: salePopupOpen 0.4s ease-out;
        }

        html:has(.little-chiku-sale-popup[open]) {
          overflow: hidden;
        }

        @keyframes salePopupOpen {
          from {
            opacity: 0;
            transform: scale(0.85) translateY(25px);
          }

          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .little-chiku-sale-popup[open] {
            animation: none;
          }
        }
      `}</style>
    </>
  )
}