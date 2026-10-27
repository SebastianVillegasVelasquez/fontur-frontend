export const TextAreaFeedBack = () => {
  return (
    <div className="p-4">
      <div className="flex items-center justify-between gap-2 mb-4">
        <p className="font-bold text-[15px]">¿Te sirvió la última respuesta?</p>
        <div
          className="flex gap-2 shrink-0"
          role="radiogroup"
          aria-label="¿Te sirvió la respuesta?"
        >
          {['Sí', 'No'].map((option) => (
            <label key={option} className="cursor-pointer">
              <input type="radio" name="helpful" value={option} className="peer sr-only" />
              <span className="w-14 h-14 flex items-center justify-center border-2 border-black rounded-full font-bold text-[14px] bg-white hover:bg-yellow-50 transition-colors peer-checked:bg-[#FFC629] peer-focus-visible:ring-2 peer-focus-visible:ring-black peer-focus-visible:ring-offset-2">
                {option}
              </span>
            </label>
          ))}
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
