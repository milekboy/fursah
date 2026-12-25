import { currentCustomer } from "../store";

export async function GET(){
  return Response.json({signedIn:Boolean(await currentCustomer())},{headers:{"Cache-Control":"private, no-store"}});
}
