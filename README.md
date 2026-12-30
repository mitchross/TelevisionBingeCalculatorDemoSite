# TelevisionBingeCalculatorDemoSite
Personal project to learn a little NodeJS and Angular. I wanted to be able to track what people searched in my app here https://play.google.com/store/apps/details?id=com.vanillax.televisionbingecalculator.app&hl=en

#Fun CSS stuff
* Google Material CSS ->http://www.getmdl.io/index.html

## Run the demo

1. Install Node.js 26 LTS and MongoDB.
2. Run `npm ci` in the repository root.
3. Set `MONGODB_URI` to a development database, such as `mongodb://127.0.0.1:27017/tvbc`.
4. Run `npm start`.
5. Open http://localhost:3000.

Run `npm test` to check the routes without a database or external network access.
The demo has no authentication. Keep it on a trusted development machine.

# Adding data
* POST
* curl -XPOST -H "Content-type: application/json" -d '{"text":"testing1"}' 'http://localhost:3000/api/searchterms'

# Get Data
* GET
* curl -XGET -H "Content-type: application/json" 'http://localhost:3000/api/searchterms'
