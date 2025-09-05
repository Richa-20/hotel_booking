import mongoose from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const roomSchema = new mongoose.Schema({
    roomNum: {
        type: String,
        required: [true, 'Please provide a name'],
        trim: true
    },
    price: {
        type: Number,
        required: [true, 'Please provide a price'],
        trim: true
    },
    discount: {
        type: Number,
        required: [true, 'Please provide a discount'],
        trim: true
    },
    finalPrice: {
        type: Number,
        // required: [true, 'Please provide a final price'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please provide a description'],
        trim: true
    },
    image: {
        type: String,
        required: [true, 'Please provide a image'],
        trim: true
    },
    categoryId: {
        type: mongoose.Schema.ObjectId,
        ref: 'RoomCategory',
        required: [true, 'Please provide a category'],
        trim: true
    },
    bedType:{
        type: String,
        required: [true, 'Please provide a bed type'],
        trim: true
    },
    maxAdults: {
        type: Number,
        required: [true, 'Please provide a max adults'],
        trim: true
    },
    maxChild:{
        type: Number,
        required: [true, 'Please provide a max child'],
        trim: true
    },
    facilityId: [{
        type: mongoose.Schema.ObjectId,
        ref: 'RoomFacility',
        required: [true, 'Please provide a facility'],
        trim: true
    }],
    floorNum:{
        type: Number,
        required: [true, 'Please provide a floor number'],
        trim: true
    },
    status: {
        type: Boolean,
        default: true
    },
});

// ✅ Auto calculate finalPrice before saving
roomSchema.pre("save", function (next) {
  // Validate discount
  if (this.discount > 100) {
    return next(new Error("Discount cannot be greater than 100%"));
  }

  // Calculate and round final price
  this.finalPrice = Math.round(this.price - (this.price * (this.discount / 100)));
  next();
});
// roomSchema.pre("save", function (next) {
//     this.finalPrice = this.price - (this.price * (this.discount / 100));
//     next();
// });

roomSchema.plugin(mongooseAggregatePaginate);

export default mongoose.model('Room', roomSchema);