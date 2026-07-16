export default {
  async fetch(request) {

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "*",
      "Content-Type": "application/json"
    };


    if(request.method === "OPTIONS"){
      return new Response(null,{
        headers:corsHeaders
      });
    }


    const TRACKING_ID =
      "mG7ODymPm3Yg8aemxKJzJX6Z6";


    try {


      const shipmentURL =
      `https://carrier.superdispatch.com/internal/web/bol/online/${TRACKING_ID}/`;


      const locationURL =
      `https://carrier.superdispatch.com/internal/web/bol/online/${TRACKING_ID}/driver-location/`;



      const headers = {

        "Origin":
        "https://bol.superdispatch.com",

        "Referer":
        "https://bol.superdispatch.com/"

      };



      const shipment =
      await fetch(shipmentURL,{
        headers
      });



      const location =
      await fetch(locationURL,{
        headers
      });



      const shipmentJSON =
      await shipment.json();


      const locationJSON =
      await location.json();



      return new Response(

        JSON.stringify({

          shipment:
          shipmentJSON,

          location:
          locationJSON

        }),

        {
          headers:corsHeaders
        }

      );



    }

    catch(error){

      return new Response(

        JSON.stringify({
          error:error.toString()
        }),

        {
          status:500,
          headers:corsHeaders
        }

      );

    }

  }
}
