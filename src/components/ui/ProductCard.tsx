
import { ShoppingCart, Store as StoreIcon } from 'lucide-react'
import { useCart } from '../../context/CartContext'
export interface Product {
  id: string
  name: string
  storeName: string
  category: string
  price: number
  image: string
  tag?: string
}

interface ProductCardProps {
  product: Product
}

function ProductCard({ product }: ProductCardProps) {
    const { addToCart } = useCart()
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60">
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {product.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-green-700 shadow-sm">
            {product.tag}
          </span>
        )}
      </div>

      <div className="p-4">
        <p className="text-xs font-medium text-green-700">
          {product.category}
        </p>

        <h3 className="mt-2 line-clamp-1 font-bold text-slate-900">
          {product.name}
        </h3>

        <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
          <StoreIcon size={13} />
          {product.storeName}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <span className="text-lg font-extrabold text-slate-900">
            ₱{product.price.toFixed(2)}
          </span>

          <button
            type="button"
            onClick={() =>
                addToCart({
                id: product.id,
                name: product.name,
                storeName: product.storeName,
                price: product.price,
                image: product.image,
                })
            }
            className="flex items-center gap-2 rounded-xl bg-blue-700 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-blue-800"
            >
            <ShoppingCart size={15} />
            Add to Cart
            </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
