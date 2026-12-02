'use server'
import Woocommerce from '@em-enterprise/woocommerce-utils'
import env from '@/src/lib/Shared/Env'

export default async function getWoocommerceApi() {
  const woocommerce = new Woocommerce({
    url: env.WOOCOMMERCE_API_DOMAIN,
    consumerKey: env.WOOCOMMERCE_CONSUMER_KEY,
    consumerSecret: env.WOOCOMMERCE_CONSUMER_SECRET,
  })

  return woocommerce
}
