import { useEffect, useState } from 'react'
import backgroundImage from './assets/background-image.jpg'
import sheetProtectorImage from './assets/sheet-protector.jpg'
import accessoryImage from './assets/accessory.jpg'
import markerImage from './assets/marker.jpg'
import tapeImage from './assets/tape.jpg'
import artImage from './assets/art.jpg'
import artPaperImage from './assets/artpaper.jpg'
import bagImage from './assets/bag.jpg'
import penImage from './assets/pen.jpg'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function App() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [quotation, setQuotation] = useState([])
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const limit = 24

  // Load categories
  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await fetch(`${API_URL}/products/categories`)
        const data = await response.json()


        if (data.success) {
          setCategories(data.categories)
        }
      } catch (err) {
        console.error('Category loading error:', err)
      }
    }

    loadCategories()
  }, [])

  // Load products whenever search, category or page changes
  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      try {
        setLoading(true)
        setError('')

        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        })

        if (search.trim()) {
          params.set('q', search.trim())
        }

        if (selectedCategory) {
          params.set('category', selectedCategory)
        }

        const response = await fetch(
          `${API_URL}/products?${params.toString()}`,
          { signal: controller.signal },
        )

        if (!response.ok) {
          throw new Error('Unable to retrieve products.')
        }

        const data = await response.json()

        if (!data.success) {
          throw new Error(data.message || 'Product loading failed.')
        }

        setProducts(data.products)
        setPagination(data.pagination)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadProducts()

    return () => controller.abort()
  }, [search, selectedCategory, page])

  function handleSearch(event) {
    setSearch(event.target.value)
    setPage(1)
  }

  function selectCategory(category) {
    setSelectedCategory(category)
    setPage(1)

    document.getElementById('products')?.scrollIntoView({
      behavior: 'smooth',
    })
  }

  function addToQuotation(product) {
    setQuotation((current) => {
      const existing = current.find((item) => item.sap === product.sap)

      if (existing) {
        return current.map((item) =>
          item.sap === product.sap
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }

      return [
        ...current,
        {
          ...product,
          quantity: 1,
        },
      ]
    })
  }

  function updateQuantity(sap, change) {
    setQuotation((current) =>
      current
        .map((item) =>
          item.sap === sap
            ? { ...item, quantity: item.quantity + change }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

function requestQuotation() {
  if (quotation.length === 0) return

  const phoneNumber = '27616376749'

  const message = [
    '*MODIRWA STATIONERY*',
    '*QUOTATION REQUEST*',
    '',
    'Hello Modirwa Stationery,',
    'I would like to request a quotation for the following products:',
    '',
    ...quotation.map(
      (item, index) =>
        `${index + 1}. ${item.description}\n` +
        `   SAP Code: ${item.sap}\n` +
        `   Quantity: ${item.quantity}\n` +
        `   Unit Price: R${Number(item.priceInclVat || 0).toFixed(2)}\n`
    ),
    '--------------------------',
    `Total products: ${quotationCount}`,
    '',
    'Please confirm availability and send me a formal quotation.',
    '',
    'Thank you.'
  ].join('\n')

  const whatsappUrl =
    `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`

  window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
}

  const quotationCount = quotation.reduce(
    (total, item) => total + item.quantity,
    0,
  )

  return (
    <div className="min-h-screen bg-white text-slate-800">
      {/* Announcement bar */}
      <div className="bg-blue-900 px-4 py-2 text-center text-sm text-white">
        Your trusted stationery partner for school, office and business.
      </div>

{/* Navigation */}
<header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
  <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">

    {/* Logo */}
    <a
      href="#home"
      className="shrink-0 text-2xl font-extrabold tracking-tight text-blue-800"
    >
      Modirwa<span className="text-blue-500">.</span>
      <span className="block text-xs font-medium tracking-widest text-slate-500">
        STATIONERY
      </span>
    </a>

    {/* Navigation links */}
    <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
      <a href="#home" className="transition hover:text-blue-700">Home</a>
      <a href="#categories" className="transition hover:text-blue-700">Categories</a>
      <a href="#products" className="transition hover:text-blue-700">Products</a>
      <a href="#contact" className="transition hover:text-blue-700">Contact</a>
    </nav>

    {/* Search bar */}
    <div className="order-3 w-full md:order-none md:flex-1 md:max-w-sm">
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">
          🔍
        </span>

        <input
          id="product-search"
          type="search"
          value={search}
          onChange={handleSearch}
          placeholder="Find your product..."
          className="w-full rounded-full border border-slate-300 bg-slate-50 py-2.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100"
        />
      </div>
    </div>

    {/* Quotation button */}
    <button
      onClick={() =>
        document.getElementById('quotation')?.scrollIntoView({
          behavior: 'smooth',
        })
      }
      className="shrink-0 rounded-lg bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900"
    >
      Quotation ({quotationCount})
    </button>

  </div>
</header>

      {/* Hero */}
<section
  id="home"
  className="relative overflow-hidden" style={{ backgroundColor: '#a8eef1' }}
>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-flex rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-800">
              Your stationery, made simple
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-sky-500 sm:text-5xl lg:text-6xl">
  Everything you need.
  <span className="block text-blue-800">All in one place.</span>
</h1>

            <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600 ">
              Discover stationery and office essentials for schools,
              businesses and everyday needs. Find your products and request
              a quotation with ease.
            </p>

            <a
              href="#products"
              className="mt-8 inline-flex items-center rounded-lg bg-blue-800 px-6 py-3.5 font-semibold shadow-sm text-white transition hover:bg-blue-900"
            >
              Explore Products <span className="ml-2">→</span>
            </a>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 text-white">
              <span>✓ School supplies</span>
              <span>✓ Office essentials</span>
              <span>✓ Quotation requests</span>
            </div>
          </div>

<div className="relative">
  <img
    src={backgroundImage}
    alt="Modirwa Stationery"
    className="h-[350px] w-full rounded-3xl object-cover shadow-xl sm:h-[450px]"
  />

  <div className="absolute -bottom-4 -left-3 rounded-xl bg-white px-5 py-3 shadow-lg sm:-left-6">
    <p className="text-sm font-bold text-blue-900">
      Simple. Convenient. Reliable.
    </p>
  </div>
</div>
        </div>
      </section>



      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-semibold text-blue-700">Browse our range</p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              Shop by category
            </h2>
          </div>

          <button
            onClick={() => selectCategory('')}
            className="text-sm font-semibold text-blue-800 hover:underline"
          >
            View all products →
          </button>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 8).map((category, index) => (
            <button
              key={category}
              onClick={() => selectCategory(category)}
              className={`rounded-2xl border p-6 text-left transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md ${
                selectedCategory === category
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-200 bg-white'
              }`}
            >
{category.toLowerCase().includes('sheet protector') ? (
  <img
    src={sheetProtectorImage}
    alt="Sheet Protector"
    className="h-20 w-full rounded-xl object-contain"
  />
) : category.toLowerCase().includes('accessor') ? (
  <img
    src={accessoryImage}
    alt="Accessories"
    className="h-20 w-full rounded-xl object-contain"
  />
) : category.toLowerCase().includes('acrylic marker') ? (
  <img
    src={markerImage}
    alt="Acrylic Marker"
    className="h-20 w-full rounded-xl object-contain"
  />
) : category.toLowerCase().includes('adhesive roller') ? (
  <img
    src={tapeImage}
    alt="Adhesive Roller"
    className="h-20 w-full rounded-xl object-contain"
  />
) : category.toLowerCase().includes('art & craft') ? (
  <img
    src={artImage}
    alt="Art & Craft"
    className="h-20 w-full rounded-xl object-contain"
  />
) : category.toLowerCase().includes('art paper/book') ? (
  <img
    src={artPaperImage}
    alt="Art Paper/Book"
    className="h-20 w-full rounded-xl object-contain"
  />
) : category.toLowerCase().includes('bag') ? (
  <img
    src={bagImage}
    alt="Bag"
    className="h-20 w-full rounded-xl object-contain"
  />
) : category.toLowerCase().includes('ballpoint pen') ? (
  <img
    src={penImage}
    alt="Ballpoint Pen"
    className="h-20 w-full rounded-xl object-contain"
  />
) : (
  <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-3xl">
    {['✏️', '📄', '📎', '📚', '🎨', '📐', '📁', '🖊️'][index]}
  </span>
)}

              <h3 className="mt-5 font-bold text-slate-900">
                {category}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Browse products
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="bg-slate-50 py-14">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-semibold text-blue-700">
                Explore the catalogue
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                {selectedCategory || 'All products'}
              </h2>

              <p className="mt-2 text-slate-600">
                {pagination
                  ? `${pagination.totalProducts.toLocaleString()} products available`
                  : 'Browse our stationery catalogue.'}
              </p>
            </div>

            <button
              onClick={() => selectCategory('')}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-blue-500"
            >
              All categories
            </button>
          </div>

          {loading && (
            <div className="py-16 text-center text-slate-600">
              Loading products...
            </div>
          )}

          {error && (
            <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
              {error}
              <p className="mt-2 text-sm">
                Please check that the backend server is running.
              </p>
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product) => (
                  <article
                    key={product.sap}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex h-48 items-center justify-center bg-white p-4">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.description}
                          loading="lazy"
                          className="h-full w-full object-contain"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none'
                          }}
                        />
                      ) : (
                        <span className="text-5xl">📦</span>
                      )}
                    </div>

                    <div className="p-5">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                        SAP: {product.sap}
                      </p>

                      <h3 className="mt-2 font-bold text-slate-900">
                        {product.description}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {product.category}
                      </p>

                      {product.brand && product.brand !== '-' && (
                        <p className="mt-1 text-xs text-slate-400">
                          Brand: {product.brand}
                        </p>
                      )}

                      <div className="mt-5 flex items-end justify-between gap-2">
                        <div>
                          <p className="text-xs text-slate-500">
                            Price incl. VAT / {product.unit || 'Each'}
                          </p>

                          <p className="mt-1 text-xl font-extrabold text-blue-900">
                            R{Number(product.priceInclVat || 0).toFixed(2)}
                          </p>
                        </div>

                        <button
                          onClick={() => addToQuotation(product)}
                          className="rounded-lg bg-blue-800 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {products.length === 0 && (
                <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <p className="text-lg font-bold text-slate-800">
                    No matching products found
                  </p>
                  <p className="mt-2 text-slate-500">
                    Try another description, SAP code or barcode.
                  </p>
                </div>
              )}

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                  <button
                    disabled={!pagination.hasPreviousPage}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Previous
                  </button>

                  <span className="text-sm font-medium text-slate-600">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>

                  <button
                    disabled={!pagination.hasNextPage}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Quotation */}
      <section id="quotation" className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="font-semibold text-blue-700">Your selected items</p>

            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              Request a quotation
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Add the products you need, review your quantities and send
              your request to Modirwa Stationery on WhatsApp.
            </p>

            <div className="mt-6 rounded-xl bg-blue-50 p-5 text-sm leading-6 text-blue-900">
              <strong>How it works</strong>
              <p className="mt-2">
                1. Choose your products.
                <br />
                2. Adjust the quantities.
                <br />
                3. Send your quotation request.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Your quotation list
              </h3>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-800">
                {quotationCount} item{quotationCount === 1 ? '' : 's'}
              </span>
            </div>

            {quotation.length === 0 ? (
              <div className="py-10 text-center">
                <span className="text-4xl">🛒</span>

                <p className="mt-4 font-semibold text-slate-800">
                  Your quotation list is empty
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Browse the products above and select what you need.
                </p>

                <a
                  href="#products"
                  className="mt-5 inline-block font-semibold text-blue-800 hover:underline"
                >
                  Browse products →
                </a>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {quotation.map((item) => (
                  <div
                    key={item.sap}
                    className="flex flex-wrap items-center justify-between gap-4 py-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt=""
                          className="h-12 w-12 rounded-xl object-contain"
                        />
                      ) : (
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                          📦
                        </span>
                      )}

                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">
                          {item.description}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          SAP: {item.sap}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateQuantity(item.sap, -1)}
                        aria-label={`Decrease quantity of ${item.description}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 font-bold hover:bg-slate-50"
                      >
                        −
                      </button>

                      <span className="min-w-5 text-center font-semibold">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => updateQuantity(item.sap, 1)}
                        aria-label={`Increase quantity of ${item.description}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 font-bold hover:bg-slate-50"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={requestQuotation}
              disabled={quotation.length === 0}
              className="mt-5 w-full rounded-lg bg-green-600 px-5 py-4 font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Share quotation on WhatsApp →
            </button>

            <p className="mt-3 text-center text-xs leading-5 text-slate-500">
              This is a quotation request, not an online payment. Final
              prices and availability will be confirmed by the business.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-blue-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 py-10 md:flex-row">
          <div>
            <p className="text-2xl font-extrabold">Modirwa Stationery</p>

            <p className="mt-3 max-w-md text-sm leading-6 text-blue-100">
              Stationery and office essentials for schools, businesses
              and everyday needs.
            </p>
          </div>

          <div>
            <p className="font-bold">Get in touch</p>

            <p className="mt-3 text-sm text-blue-100">
              +27 61 637 6749
            </p>
            <p className="mt-3 text-sm text-blue-100">
              Roodekop ext 31 , Germiston
            </p>
          </div>
        </div>

        <div className="border-t border-blue-800 px-5 py-4 text-center text-xs text-blue-200">
          © {new Date().getFullYear()} Modirwa Stationery. All rights reserved.
        </div>
      </footer>
    </div>
  )
}

export default App