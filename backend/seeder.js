/* Seeder for BookShop backend
   - Inserts sample data (>=10 records per collection)
   - Maintains relations between models: CategoryBook -> Book -> BookSale, Review, Order items, Cart items
   - Run: MONGO_URI set in .env, then `npm run seed` from backend folder
*/

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const CategoryBook = require('./models/categoryBookModel');
const User = require('./models/userModel');
const Book = require('./models/bookModel');
const BookSale = require('./models/bookSaleModel');
const Image = require('./models/images');
const Review = require('./models/reviewModel');
const Order = require('./models/orderModel');
const { Cart } = require('./models/cartModel');
const Address = require('./models/addressModel');
const Discount = require('./models/discountModel');
const Payment = require('./models/paymentModel');
const Shipping = require('./models/shippingModel');

const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/bookshop';

async function connect() {
    await mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');
}

function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function clearAll() {
    await CategoryBook.deleteMany({});
    await User.deleteMany({});
    await Book.deleteMany({});
    await BookSale.deleteMany({});
    await Image.deleteMany({});
    await Review.deleteMany({});
    await Order.deleteMany({});
    await Cart.deleteMany({});
    await Address.deleteMany({});
    await Discount.deleteMany({});
    await Payment.deleteMany({});
    await Shipping.deleteMany({});
    console.log('Cleared existing collections');
}

async function seed() {
    await connect();
    await clearAll();

    // 1. Categories (>=10)
    const categoriesData = [];
    for (let i = 1; i <= 10; i++) {
        categoriesData.push({ nameCategory: `Category ${i}`, image: `https://picsum.photos/seed/cat${i}/400/300` });
    }
    const categories = await CategoryBook.insertMany(categoriesData);
    console.log('Inserted categories:', categories.length);

    // 2. Users (>=10)
    const usersData = [];
    for (let i = 1; i <= 12; i++) {
        const plain = `Password1!${i}`; // satisfies regex
        const hashed = bcrypt.hashSync(plain, 8);
        usersData.push({
            fullName: `User ${i}`,
            email: `user${i}@example.com`,
            phone: `0900000${(100 + i).toString().slice(-3)}`,
            password: hashed,
            image: `https://i.pravatar.cc/150?img=${i}`,
            dateOfBirth: new Date(1990, i % 12, (i % 27) + 1),
            role: i === 1 ? 1 : 0,
            grade: randInt(0, 5),
            tokens: []
        });
    }
    const users = await User.insertMany(usersData);
    console.log('Inserted users:', users.length);

    // 3. Addresses: each first 6 users get 1-2 addresses
    const addressesDocs = [];
    for (let i = 0; i < 6; i++) {
        addressesDocs.push({
            userId: users[i]._id,
            addresses: [
                {
                    name: users[i].fullName,
                    phone: users[i].phone,
                    street: `Street ${(i + 1) * 10}`,
                    idWard: 100 + i,
                    ward: `Ward ${i + 1}`,
                    idDistrict: 200 + i,
                    district: `District ${i + 1}`,
                    idProvince: 300 + i,
                    province: `Province ${i + 1}`,
                    isDefault: true
                }
            ]
        });
    }
    await Address.insertMany(addressesDocs);
    console.log('Inserted addresses:', addressesDocs.length);

    // 4. Books (>=10), assign random category
    const booksData = [];
    for (let i = 1; i <= 15; i++) {
        const cat = categories[randInt(0, categories.length - 1)];
        booksData.push({
            title: `Book Title ${i}`,
            author: `Author ${randInt(1, 10)}`,
            description: `This is a description for Book ${i}`,
            images: [`https://picsum.photos/seed/book${i}/600/900`],
            publisher: `Publisher ${randInt(1, 5)}`,
            categoryId: cat._id
        });
    }
    const books = await Book.insertMany(booksData);
    console.log('Inserted books:', books.length);

    // 5. BookSale entries for books (>=10)
    const bookSales = [];
    for (let i = 0; i < books.length; i++) {
        bookSales.push({
            bookId: books[i]._id,
            quantity: randInt(0, 100),
            price: randInt(10000, 500000),
            discount: randInt(0, 30),
            status: 'available'
        });
    }
    await BookSale.insertMany(bookSales);
    console.log('Inserted bookSales:', bookSales.length);

    // 6. Images collection: create some extra images
    const imagesData = [];
    for (let i = 1; i <= 12; i++) imagesData.push({ imgUrl: `https://picsum.photos/seed/img${i}/800/600` });
    const images = await Image.insertMany(imagesData);
    console.log('Inserted images:', images.length);

    // 7. Discounts (>=10) mixed types
    const discountsData = [];
    for (let i = 1; i <= 10; i++) {
        const isPercent = i % 2 === 0;
        discountsData.push({
            discountCode: `DISC${100 + i}`,
            discountName: isPercent ? `Percent ${i}` : `Amount ${i}`,
            discountDescription: `Sample discount ${i}`,
            percent: isPercent ? randInt(5, 50) : undefined,
            amount: !isPercent ? randInt(10000, 100000) : undefined,
            maxAmountDiscount: isPercent ? randInt(10000, 50000) : undefined,
            minOfTotalPrice: randInt(0, 200000),
            maxUsage: randInt(0, 100),
            usedBy: [],
            dateStart: new Date(),
            dateExpire: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
            discountType: isPercent ? 'percentage' : 'amount',
            discountFor: 'customer'
        });
    }
    const discounts = await Discount.insertMany(discountsData);
    console.log('Inserted discounts:', discounts.length);

    // 8. Shipping areas (>=3)
    const shippings = [];
    for (let i = 1; i <= 5; i++) {
        shippings.push({ areaName: `Area ${i}`, shippingFee: randInt(15000, 70000), provinces: [{ provinceId: 10 + i, provinceName: `Province ${i}` }] });
    }
    await Shipping.insertMany(shippings);
    console.log('Inserted shippings:', shippings.length);

    // 9. Orders (>=10) and Payments
    const ordersData = [];
    const paymentsData = [];
    for (let i = 0; i < 12; i++) {
        const user = users[randInt(0, users.length - 1)];
        const bookSample = books[randInt(0, books.length - 1)];
        const qty = randInt(1, 5);
        const price = randInt(50000, 300000);
        const discount = i % 3 === 0 ? discounts[randInt(0, discounts.length - 1)]._id : null;
        const shippingFee = randInt(15000, 50000);
        const totalPrice = price * qty;
        const finalAmount = totalPrice - (discount ? Math.floor(totalPrice * 0.1) : 0) + shippingFee;

        const order = {
            userId: user._id,
            address: `${user.fullName} - ${user.phone} - Some street`,
            itemsPayment: [{ bookId: bookSample._id, quantity: qty, price }],
            discountId: discount,
            shippingFee,
            totalPrice,
            finalAmount,
            orderStatus: ['pending', 'confirm', 'shipping', 'completed'][randInt(0, 3)],
            deliveryAt: new Date(Date.now() + randInt(1, 10) * 24 * 3600 * 1000)
        };
        ordersData.push(order);

        paymentsData.push({
            transactionId: `TX${Date.now()}${i}`,
            orderId: null, // set after insert
            userId: user._id,
            paymentMethod: i % 2 === 0 ? 'momo' : 'cash',
            paymentStatus: i % 4 === 0 ? 'success' : 'pending',
            finalAmount
        });
    }
    const orders = await Order.insertMany(ordersData);
    // link payments to orders
    for (let i = 0; i < paymentsData.length; i++) {
        paymentsData[i].orderId = orders[i]._id;
    }
    await Payment.insertMany(paymentsData);
    console.log('Inserted orders:', orders.length, 'payments:', paymentsData.length);

    // 10. Carts (>=10) - some users have carts
    const cartsData = [];
    for (let i = 0; i < 10; i++) {
        const user = users[i];
        cartsData.push({ userId: user._id, cartItems: [{ bookId: books[randInt(0, books.length - 1)]._id, quantity: randInt(1, 4), price: randInt(50000, 200000) }] });
    }
    await Cart.insertMany(cartsData);
    console.log('Inserted carts:', cartsData.length);

    // 11. Reviews (>=10) linked to orders & books
    const reviewsData = [];
    for (let i = 0; i < 12; i++) {
        const user = users[randInt(0, users.length - 1)];
        const book = books[randInt(0, books.length - 1)];
        const order = orders[randInt(0, orders.length - 1)];
        reviewsData.push({ userId: user._id, bookId: book._id, orderId: order._id, rating: randInt(1, 5), comment: `This is a review ${i} for book ${book.title}` });
    }
    await Review.insertMany(reviewsData);
    console.log('Inserted reviews:', reviewsData.length);

    console.log('Seeding completed');
    mongoose.disconnect();
}

seed().catch(err => { console.error(err); mongoose.disconnect(); process.exit(1); });
