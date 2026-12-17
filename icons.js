const paths={
  farm:'<path fill="#92bb4f" d="M2 27Q12 19 30 26V29H2Z"/><path fill="#ea7450" d="M6 15L15 5L25 14V26H6Z"/><path fill="#fff1ca" d="M10 16H21V26H10Z"/><path d="M10 16L21 26M21 16L10 26" stroke="#bc6441" stroke-width="2"/><path d="M3 16L8 8L15 4L23 8L28 16" stroke="#88462f" stroke-width="3"/><circle cx="15.5" cy="11" r="2.3" fill="#ffdf90"/>',
  water:'<path d="M16 2C14 9 5 14 6 21C7 33 26 32 26 20Q26 14 16 2" fill="#5cc6ed" stroke="#428db7"/><path d="M10 19Q10 24 15 25" stroke="white" stroke-width="3"/>',
  sun:'<path d="M16 2V5M16 27V30M2 16H5M27 16H30M6 6L8 8M24 24L26 26M6 26L8 24M24 8L26 6" stroke="#e99a2f" stroke-width="3"/><circle cx="16" cy="16" r="8" fill="#ffca39" stroke="#f3a935"/>',
  moon:'<path d="M21 3A13.5 13.5 0 1 0 29 22Q10 24 21 3Z" fill="#aba1ee" stroke="#8878ba"/><path d="M24 6L26 11L31 13L26 15L24 20L22 15L17 13L22 11Z" stroke="none" fill="#ffcc50"/>',
  coin:'<circle fill="#eda32b" stroke="#bc7923" cx="16" cy="17" r="13"/><circle cx="16" cy="15" r="11" fill="#ffdb62" stroke="#fff097"/><path d="M16 7L21 15L16 23L11 15Z" fill="#e99b1e" stroke="none"/>',
  today:'<g transform="rotate(-8 16 16)"><rect x="5" y="5" width="22" height="24" rx="4" fill="#d3995d" stroke="#93572f"/><rect x="8" y="8" width="16" height="18" rx="2" fill="#fff6d9" stroke="none"/><rect x="11" y="3" width="10" height="7" rx="3" fill="#f5c658" stroke="#a56736"/><path d="M11 17L15 21L22 14" stroke="#629646" stroke-width="3"/></g>',
  focus:'<path d="M13 4H19M16 4V9M24 10L27 7" stroke="#88452f" stroke-width="3"/><circle cx="16" cy="18" r="12" fill="#ef8564" stroke="#aa583c"/><circle cx="16" cy="18" r="9" stroke="none" fill="#fff5dc"/><path d="M16 12V18L20 20" stroke="#76472c" stroke-width="2.3"/>',
  field:'<path d="M7 17C6 5 25 3 25 17" stroke="#a16137" stroke-width="3"/><path d="M15 17Q3 20 2 8Q14 6 15 17" fill="#9ac349" stroke="#698847"/><circle cx="21" cy="14" r="6" fill="#ff8247" stroke="#a7552c"/><path d="M20 10Q21 3 30 4Q30 10 20 10Z" fill="#7caf4e" stroke="#65843b"/><path d="M3 16H29L26 28H6Z" fill="#e7a657" stroke="#9d622f"/><path d="M10 20L11 25M16 20V25M22 20L21 25" stroke="#b77033" stroke-width="2.5"/>',
  stats:'<path d="M6 5H23Q27 5 27 9V29H7Q3 29 3 25V9Q3 5 6 5Z" fill="#78a982" stroke="#466d50"/><path d="M7 24H27V29H7Q3 26 7 24Z" fill="#fff0c5" stroke="#617e56"/><path d="M15 17Q13 8 24 8Q24 18 15 17M15 17Q6 18 7 11Q15 10 15 17M15 17V20" fill="#e0eb93" stroke="#fff0b8"/>',
  leaf:'<path d="M5 27L16 16M8 23Q2 7 28 4Q28 29 8 23Z" fill="#9dbf46" stroke="#689147" stroke-width="2"/>',
  eye:'<path d="M2 16Q16 -4 30 16Q16 36 2 16Z"/><circle cx="16" cy="16" r="5"/>',
  close:'<path d="M8 8L24 24M24 8L8 24"/>',
  add:'<path d="M6 16H26M16 6V26"/>',
  next:'<path d="M12 7L21 16L12 25"/>',
  back:'<path d="M21 7L12 16L21 25"/>',
  check:'<path d="M5 17L12 24L27 8" stroke-width="4"/>'
}
export const icon=name=>'<svg class="art" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">'+paths[name]+'</svg>'
