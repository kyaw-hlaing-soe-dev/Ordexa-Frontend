type Translate = (en: string, my: string) => string
export function customerOrderStatus(t: Translate, status: string) {
  const labels: Record<string, string> = {
    NEW: t('New', 'အသစ်'),
    CONFIRMED: t('Confirmed', 'အတည်ပြုပြီး'),
    PACKED: t('Packed', 'ထုပ်ပိုးပြီး'),
    DELIVERED: t('Delivered', 'ပို့ပြီး'),
    CANCELLED: t('Cancelled', 'ပယ်ဖျက်ပြီး'),
  }
  return labels[status] ?? status
}
export function addressLabel(t: Translate, label: string) {
  return label === 'Home' ? t('Home', 'အိမ်') : label === 'Work' ? t('Work', 'အလုပ်') : label
}
