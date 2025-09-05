import mongoose from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const roomFacilitySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name'],
        trim: true
    },
    icon:{
        type: String, 
        required: [true, 'Please provide a icon'],
        trim: true
    }
});

roomFacilitySchema.plugin(mongooseAggregatePaginate);
export default mongoose.model('RoomFacility', roomFacilitySchema);