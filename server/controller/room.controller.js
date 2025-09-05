import roomModel from "../model/roomModel.js"
import roomCategoryModel from "../model/roomCategoryModel.js"
import roomFacilityModel from "../model/roomFacilityModel.js"
import handleAggregatePagination from "../service/handlepagination.js"
import deleteImage from "../service/deleteImage.js"
const roomController = {

    // ----------------- Room  Controller -----------------
    //render room page
    renderRoomPage: async (req, res) => {
        return res.render('rooms/index', { dataTableAPI: `${req.baseUrl}/api/rooms` });
    },

    // Get Rooms (API with pagination for DataTable)
    getRoomApi: async (req, res, next) => {
        try {
            const pipeline = [
                {
                    $addFields: {
                        roomNum: { $toString: "$roomNum" },
                        status: { $toString: "$status" },
                        price: { $toString: "$finalPrice" },
                    }
                },
                { $sort: { _id: -1 } }
            ];
            const columns = [
                { col: 'S.No', maxWidth: 1000 },
                { col: 'roomNum', filter: 'search' },
                { col: 'bedType', filter: 'search' },
                { col: 'price', filter: 'search' },
                { col: 'status', filter: 'search' },
                { col: 'actions', actions: { edit: true, del: true }, maxWidth: 1000 },
            ];
            const response = await handleAggregatePagination(roomModel, pipeline, {
                page: req.query.page,
                limit: req.query.size,
            });

            return res.json({
                last_row: response.totalDocs,
                last_page: response.totalPages,
                data: response.collectionData,
                columns
            })

        } catch (error) {
            next(error);
            // res.status(500).json({ success: false, message: error.message });
        }
    },

    // render add room page
    renderAddRoomPage: async (req, res) => {
        const facilities = await roomFacilityModel.find({});
        const categories = await roomCategoryModel.find({});
        return res.render('rooms/add', { facilities, categories });
    },

    // create room 
    createRoom: async (req, res, next) => {
        try {
            const { roomNum, price, discount, floorNum, description, bedType, maxAdults, maxChild, categoryId, facilityId, status } = req.body;
            const image = req.file?.filename;
            if (!roomNum || !price || !discount || !floorNum || !description || !bedType || !maxAdults || !maxChild || !categoryId || !facilityId || !status) {
                req.session.error = 'Please fill all fields!';
                return res.redirect('/admin/rooms/add');
            }
            const existingRoom = await roomModel.findOne({ roomNum });
            if (existingRoom) {
                req.session.error = 'Room number is already exists!';
                return res.redirect('/admin/rooms/add');
            }
            const roomStatus = (status === 'Publish') ? true : false;
            await roomModel.create({ roomNum, price, discount, floorNum, image, description, bedType, maxAdults, maxChild, categoryId, facilityId, status: roomStatus });

            res.redirect('/admin/rooms');

        } catch (error) {
            console.error('createRoom error:', error);
            // 🧹 Step 4: Clean up uploaded images if error occurs
            if (req.files && req.files["images[]"]) {
                for (const file of req.files["images[]"]) {
                    await deleteImage(`roomImage/${file.filename}`);
                }
            }
            next(error);
            // req.session.error = 'Something went wrong!';
            // res.status(500).json({ success: false, message: 'Server Error' });
        }
    },

    // fetch single room by id
    fetchRoomById: async (req, res, next) => {
        try {
            const room = await roomModel.findById(req.params.id);
            const categories = await roomCategoryModel.find({});
            const facilities = await roomFacilityModel.find({})
            if (!room) {
                req.session.error = "Room is not found!"
                return res.redirect('/admin/rooms');
            }
            return res.render('rooms/update', { facilities,  categories, room })
        } catch (error) {
            console.error('fetchRoomById error:', error);
            next(error);
            // next(createError(err.message, 500));
            // res.status(500).json({ success: false, message: 'Server Error' });
        }
    },

    // update room 
    updateRoom: async (req, res, next) => {
        try {
            const id = req.params.id;
            const room = await roomModel.findById(req.params.id);
            if (!room) {
                req.session.error = 'Room is not found!';
                return res.redirect(`/admin/rooms/edit/${id}`);
            }
            const { status } = req.body;
            const roomStatus = (status === 'Publish') ? true : false;
            const updatedRoom = await roomModel.findByIdAndUpdate(req.params.id, { ...req.body, status: roomStatus }, { new: true, runValidators: true });
            console.log(updatedRoom);
            
            if (!updatedRoom) {
                req.session.error = 'Room is not found!';
                return res.redirect(`/admin/rooms/edit/${id}`);
            }
            req.session.success = 'Room is updated successfully!';
            res.redirect(`/admin/rooms`);
            // res.status(200).json({ success: true, message: 'Admin updated successfully!', facility: updatedFacility });

        } catch (error) {
            console.error('updateRoom error:', error);
            next(error);
            // res.status(500).json({ success: false, message: 'Server Error' });
        }
    },

    // delete room 
    deleteRoom: async (req, res, next) => {
        try {
            const room = await roomModel.findByIdAndDelete(req.params.id);
            if (!room) {
                req.session.error = 'Room is not found!'
                return res.redirect('/admin/rooms');
            }
            req.session.success = "Room deleted successfully!";
            return res.redirect('/admin/rooms');
        } catch (error) {
            console.error('deleteRoom error:', error);
            next(error);
            // res.status(500).json({ success: false, message: 'Server Error' });
        }
    },


    // ----------------- Room Category Controller -----------------

    // render room facility page
    renderRoomCategoryPage: async (req, res) => {
        return res.render('rooms/category/index', { dataTableAPI: `${req.baseUrl}/api/room-categories` });
    },

    // Get categories (API with pagination for DataTable)
    getRoomCategoryApi: async (req, res, next) => {
        try {
            const pipeline = [
                { $sort: { _id: -1 } }
            ]
            const columns = [
                { col: 'S.No', maxWidth: 1000 },
                { col: 'name', filter: 'search' },
                { col: 'actions', actions: { edit: true, del: true }, maxWidth: 1000 },
            ];
            const response = await handleAggregatePagination(roomCategoryModel, pipeline, {
                page: req.query.page,
                limit: req.query.size,
            });
            return res.json({
                last_row: response.totalDocs,
                last_page: response.totalPages,
                data: response.collectionData,
                columns
            })
        } catch (error) {
            next(error);
        }
    },

    // render add room category page
    renderAddRoomCategoryPage: async (req, res) => res.render('rooms/category/add'),

    // create room facility
    createRoomCategory: async (req, res, next) => {
        try {
            const { name } = req.body;
            if (!name) {
                req.session.error = 'Please fill all fields!';
                return res.redirect('/admin/room-facilities/add');
            }
            const existingCategory = await roomCategoryModel.findOne({ name });
            if (existingCategory) {
                req.session.error = 'Room category  is already exists!';
                return res.redirect('/admin/room-categories/add');
                // return res.status(400).json({ success: false, message: 'Admin with this email or username already exists!' });
            }
            await roomCategoryModel.create({ name });
            res.redirect('/admin/room-categories');
        } catch (error) {
            console.error('createRoomCategory error:', error);
            next(error);
        }
    },

    // fetch single room category by id
    fetchRoomCategoryById: async (req, res, next) => {
        try {
            const category = await roomCategoryModel.findById(req.params.id);
            if (!category) {
                req.session.error = "Room category is not found!"
                return res.redirect('/admin/room-categories');
            }
            return res.render('rooms/category/update', { category })
        } catch (error) {
            console.error('fetchRoomCategoryById error:', error);
            next(error);
            // next(createError(err.message, 500));
            // res.status(500).json({ success: false, message: 'Server Error' });
        }
    },

    // update room category
    updateRoomCategory: async (req, res, next) => {
        try {
            const category = await roomCategoryModel.findById(req.params.id);
            if (!category) {
                req.session.error = 'Room category is not found!';
                return res.redirect(`/admin/room-categories/edit/${req.params.id}`);
            }

            // ✅ Check if another category already exists with the same name
            const existingCategory = await roomCategoryModel.findOne({
                name: req.body.name,
                _id: { $ne: req.params.id }   // exclude current category
            });

            if (existingCategory) {
                req.session.error = 'Room category already exists!';
                return res.redirect(`/admin/room-categories/edit/${req.params.id}`);
            }
            // ✅ Update if no duplicate found
            const updatedCategory = await roomCategoryModel.findByIdAndUpdate(
                req.params.id,
                req.body,
                { new: true, runValidators: true }
            );
            req.session.success = 'Room category updated successfully!';
            res.redirect('/admin/room-categories');

        } catch (error) {
            console.error('updateRoomCategory error:', error);
            next(error);
        }
    },

    // delete room category
    deleteRoomCategory: async (req, res, next) => {
        try {
            const category = await roomCategoryModel.findByIdAndDelete(req.params.id);
            if (!category) {
                req.session.error = 'Room category is not found!';
                return res.redirect('/admin/room-categories');
            }
            req.session.success = 'Room category is deleted successfully!';
            return res.redirect('/admin/room-categories');
        } catch (error) {
            console.error('deleteRoomCategory error:', error);
            next(error);
        }
    },


    // ----------------- Room Facility Controller -----------------

    // render room facility page
    renderRoomFaciliityPage: async (req, res) => {
        return res.render('rooms/facility/index', { dataTableAPI: `${req.baseUrl}/api/room-facilities` });
    },

    // Get Facilities (API with pagination for DataTable)
    getFacilitiesApi: async (req, res, next) => {
        try {
            const pipeline = [
                { $sort: { _id: -1 } }
            ]
            const columns = [
                { col: 'S.No', maxWidth: 1000 },
                { col: 'name', filter: 'search' },
                { col: 'actions', actions: { edit: true, del: true }, maxWidth: 1000 },
            ];
            const response = await handleAggregatePagination(roomFacilityModel, pipeline, {
                page: req.query.page,
                limit: req.query.size,
            });

            return res.json({
                last_row: response.totalDocs,
                last_page: response.totalPages,
                data: response.collectionData,
                columns
            })

        } catch (error) {
            next(error);
            // res.status(500).json({ success: false, message: error.message });
        }
    },

    // render add room facility page
    renderAddRoomFaciliityPage: async (req, res) => res.render('rooms/facility/add'),

    // create room facility
    createRoomFaciliity: async (req, res, next) => {
        try {
            const { name, icon } = req.body;
            if (!name || !icon) {
                req.session.error = 'Please fill all fields!';
                return res.redirect('/admin/room-facilities/add');
            }

            const existingFacility = await roomFacilityModel.findOne({ name });
            if (existingFacility) {
                req.session.error = 'Room facility name is already exists!';
                return res.redirect('/admin/room-facilities/add');
            }

            await roomFacilityModel.create({ name, icon });
            res.redirect('/admin/room-facilities');

        } catch (error) {
            console.error('createRoomFaciliity error:', error);
            next(error);
            // req.session.error = 'Something went wrong!';
            // res.status(500).json({ success: false, message: 'Server Error' });
        }
    },

    // fetch single room faciliy by id
    fetchRoomFaciliityById: async (req, res, next) => {
        try {
            const facility = await roomFacilityModel.findById(req.params.id);
            if (!facility) {
                req.session.error = "Room faciity not found!"
                return res.redirect('/admin/room-facilities');
            }
            return res.render('rooms/facility/update', { facility })
        } catch (error) {
            console.error('fetchRoomFaciliityById error:', error);
            next(error);
            // next(createError(err.message, 500));
            // res.status(500).json({ success: false, message: 'Server Error' });
        }
    },

    // update room faciity
    updateRoomFaciliity: async (req, res, next) => {
        try {
            const id = req.params.id;
            const facility = await roomFacilityModel.findById(req.params.id);
            // if (!admin) return res.status(404).json({ success: false, message: 'Admin not found!' });
            if (!facility) {
                req.session.error = 'Room facility not found!';
                return res.redirect(`/admin/room-facilities/edit/${id}`);
            }
            // ✅ Check if another facility already exists with the same name
            const existingFacility = await roomFacilityModel.findOne({
                name: req.body.name,
                _id: { $ne: req.params.id }   // exclude current category
            });

            if (existingFacility) {
                req.session.error = 'Room facility already exists!';
                return res.redirect(`/admin/room-facilities/edit/${id}`);
            }

            const updatedFacility = await roomFacilityModel.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
            if (!updatedFacility) {
                req.session.error = 'Room facility not found!';
                return res.redirect(`/admin/room-facilities/edit/${id}`);
            }
            req.session.success = 'Room facility updated successfully!';
            res.redirect(`/admin/room-facilities`);
            // res.status(200).json({ success: true, message: 'Admin updated successfully!', facility: updatedFacility });

        } catch (error) {
            console.error('updateAdminUser error:', error);
            next(error);
            // res.status(500).json({ success: false, message: 'Server Error' });
        }
    },

    // delete room facility
    deleteRoomFaciliity: async (req, res, next) => {
        try {
            const faciity = await roomFacilityModel.findByIdAndDelete(req.params.id);
            if (!faciity) {
                req.session.error = 'Room facility not found!'
                return res.redirect('/admin/room-facilities');
            }
            req.session.success = "Room facility deleted successfully!";
            return res.redirect('/admin/room-facilities');
        } catch (error) {
            console.error('deleteRoomFaciliity error:', error);
            next(error);
            // res.status(500).json({ success: false, message: 'Server Error' });
        }
    },

}

export default roomController;