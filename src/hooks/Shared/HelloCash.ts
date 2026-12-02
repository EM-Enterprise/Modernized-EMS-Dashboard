import HellocashApi from '@em-enterprise/hellocash-api'
import env from '@/src/lib/Shared/Env'

export default function getHellocashAPI() {
  return new HellocashApi(env.HELLOCASH_AUTH_TOKEN)
}
