export const TextAreaFeedBack = () => {
  return (
    <div className="p-4">
      <div className="flex items-center justify-between gap-2 mb-4">
        <p className="font-bold text-[15px]">¿Te sirvió la última respuesta?</p>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            className="w-14 h-14 flex items-center justify-center border-2 border-black rounded-full font-bold text-[14px] bg-white hover:bg-yellow-50 transition-colors"
          >
            Sí
          </button>
          <button
            type="button"
            className="w-14 h-14 flex items-center justify-center border-2 border-black rounded-full font-bold text-[14px] bg-white hover:bg-yellow-50 transition-colors"
          >
            No
          </button>
        </div>
      </div>

      <label className="block">
        <p className="font-bold text-[15px] mb-1.5">
          Cuéntanos más <span className="font-normal italic">(opcional)</span>
        </p>
        <textarea
          maxLength={500}
          placeholder="Ej.: la respuesta mezcló dos módulos, o le faltó el ejemplo en inglés."
          className="w-full h-28 p-3 border-2 border-black rounded-2xl text-[14px] placeholder:text-gray-400 resize-none bg-white focus:outline-none"
        />
      </label>

      <p className="text-[12px] text-gray-600 mt-1">0 / 500</p>
    </div>
  )
}
