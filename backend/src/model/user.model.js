// Mongoose model for application users.
const mongoose = require('mongoose');

// User schema with profile info and hashed password.
const userSchema = new mongoose.Schema({

    // Unique email used for login.
    email:{
        type:String,
        required: true,
        unique:true
    }, 

    // Embedded full name object.
    fullName:{
        firstName:{
            type:String,
            required:true
        },
        lastName:{
            type:String,
            required:true
        }
    },

    // Stored hashed password.
    password:{
        type:String,
        required:true
    }

},{
    timestamps:true
})

const userModel = mongoose.model('user',userSchema);

module.exports = userModel;