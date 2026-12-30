import { FaWhatsapp } from 'react-icons/fa'
import { FiArrowUp } from 'react-icons/fi'

export default function FloatingActions() {
  // Replace with your WhatsApp number
  const phoneNumber = '3218980328'

  const message = 'Hello! I need some information about your products.'

  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`

  const goToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  return (
    <div className="fixed bottom-6 right-5 z-50 flex flex-col items-center gap-3">

      {/* WhatsApp Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        title="Chat with us"
        className="flex size-13 items-center justify-center rounded-full
        bg-[#25D366] text-white shadow-lg shadow-green-900/20
        transition-all duration-300 hover:scale-110 hover:bg-[#1ebe5d]
        cursor-pointer"
      >
        <FaWhatsapp className="size-7" />
      </a>

      <button
        type="button"
        onClick={goToTop}
        aria-label="Go to top"
        title="Go to top"
        className="flex size-12 items-center justify-center rounded-full
        bg-gradient-to-br bg-sun text-white shadow-lg
        transition-all duration-300 hover:-translate-y-1
        hover:shadow-xl cursor-pointer"
      >
        <FiArrowUp className="size-5" />
      </button>

    </div>
  )
}
