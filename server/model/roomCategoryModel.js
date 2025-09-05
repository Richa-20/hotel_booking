import mongoose from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import slugify from "slugify"

const roomCategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name'],
        trim: true
    },
    slug:{
        type: String,
        // required: [true, 'Please provide a slug'],
        unique: true,
        lowercase: true
    }
});

roomCategorySchema.pre('save', function(next) {
    this.slug = slugify(this.name, { lower: true });
    next();
});
roomCategorySchema.plugin(mongooseAggregatePaginate);
export default mongoose.model('RoomCategory', roomCategorySchema);