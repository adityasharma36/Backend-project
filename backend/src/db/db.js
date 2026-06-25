// MongoDB driver.
const mongoose = require('mongoose');

// Create a single reusable DB connection during app startup.
async function connectedToDB(){
    try{
        // Read connection URL from environment and connect.
        await mongoose.connect(process.env.MONGOOSE_URL)
        console.log("data successfully connected")
    }
    catch(err){
        console.log(err)
    }
}

module.exports = connectedToDB;