import { useParams } from 'react-router-dom';
import { toast, ToastContainer } from "react-toastify";
import { useEffect, useState } from 'react';
import { fetchBook } from '../../services/bookService';
import { addItemToCart } from '../../services/cartService';
import { useStateContext } from '../../context/UserContext'
import { useNavigate } from 'react-router-dom';
import '../../css/user/ProductDetail.scss'
import '../../css/library-theme.css'

import BookReviews from '../../components/BookReviews';


const ProductDetail = () => {
    const { productId } = useParams();
    const [bookDetail, setBookDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [amount, setAmount] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const { user } = useStateContext();
    const navigate = useNavigate();

    const [bookSale, setBookSale] = useState({ price: 0, discount: 0 });
    const priceDiscount = bookSale.price - (bookSale.price * (bookSale.discount / 100));
    const [selectedImage, setSelectedImage] = useState(null);

    useEffect(() => {
        const fetchBookSaleDetails = async () => {
            const response = await fetch(`http://localhost:4000/api/bookSales/${productId}`);
            const data = await response.json();

            if (response.ok) {
                setBookSale(data);
                if (data.quantity > 0) {
                    setAmount(1);
                }
            }
        };

        fetchBookSaleDetails();
    }, [productId]);


    const formatCurrency = (value) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    };


    useEffect(() => {
        const getBookDetail = async () => {
            try {
                const book = await fetchBook(productId);
                setBookDetail(book);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching book:', error);
                setError('Không thể tải dữ liệu sách');
                setLoading(false);
            }
        };
        getBookDetail();
    }, [productId]);

    useEffect(() => {
        if (!bookDetail) return;
        // support both string and array images
        if (Array.isArray(bookDetail.images) && bookDetail.images.length > 0) {
            setSelectedImage(bookDetail.images[0]);
        } else if (typeof bookDetail.images === 'string') {
            setSelectedImage(bookDetail.images);
        } else {
            setSelectedImage(null);
        }
    }, [bookDetail]);

    if (loading) return <p>Đang tải dữ liệu...</p>;
    if (error) return <p>{error}</p>;
    if (!bookDetail) return <p>Không tìm thấy sách</p>;

    const increaseAmount = () => {
        setAmount((prevAmount) => {
            return prevAmount < bookSale.quantity ? prevAmount + 1 : prevAmount;
        });
    };

    const decreaseAmount = () => {
        if (bookSale.quantity > 0)
            setAmount((prevAmount) => (prevAmount > 1 ? prevAmount - 1 : 1));


    };

    const fullText = bookDetail.description;

    const toggleExpanded = () => {
        setExpanded(!expanded);
    };

    const isTextLong = () => {
        const tempElement = document.createElement("div");
        tempElement.style.visibility = "hidden";
        tempElement.style.position = "absolute";
        tempElement.style.maxWidth = "600px"; // Width of the card
        tempElement.style.fontSize = "1rem"; // Match the font size
        tempElement.innerText = fullText;
        document.body.appendChild(tempElement);
        const isLong = tempElement.scrollHeight > 100; // Compare to max height
        document.body.removeChild(tempElement);
        return isLong;
    };

    const showMoreButton = isTextLong();

    const handleAddItemToCart = async (itemData) => {
        try {
            await addItemToCart(itemData);
        }
        catch (error) {
            console.log("lỗi, không thể thêm giỏ hàng", error)
        }
    }

    const addToCart = (product) => {
        if (user) {
            const itemData = { userId: user._id, bookId: product._id, quantity: amount, price: priceDiscount }
            handleAddItemToCart(itemData);
        }
        else {


            let cart = JSON.parse(localStorage.getItem('cart')) || [];

            // Kiểm tra xem sản phẩm đã có trong giỏ hàng chưa
            const existingProduct = cart.find(item => item.id === product._id);
            if (existingProduct) {
                // Nếu có, cập nhật số lượng sản phẩm trong giỏ hàng
                existingProduct.quantity += amount;
            } else {
                // Nếu không, thêm sản phẩm mới vào giỏ hàng
                cart.push({ id: product._id, quantity: amount, price: priceDiscount });
            }

            // Lưu giỏ hàng vào Local Storage
            localStorage.setItem('cart', JSON.stringify(cart));
        }


        if (amount > 0) {


            toast.success(<div className="d-flex justify-content-center align-items-center gap-2">
                Sản phẩm đã được thêm vào giỏ hàng

            </div>,
                {
                    position: "top-center", // Hiển thị toast ở vị trí trung tâm trên
                    autoClose: 1500, // Đóng sau 3 giây
                    hideProgressBar: true, // Ẩn thanh tiến độ
                    closeButton: false, // Ẩn nút đóng
                    className: "custom-toast", // Thêm class để tùy chỉnh CSS
                    draggable: false, // Tắt kéo di chuyển
                    rtl: false, // Không hỗ trợ RTL
                }
            );
        }
        else if (amount === 0 && bookSale.quantity <= 0) {
            toast.error(<div className="d-flex justify-content-center align-items-center gap-2">
                Sản phẩm đã hết hàng vui lòng quay lại sau

            </div>,
                {
                    position: "top-center", // Hiển thị toast ở vị trí trung tâm trên
                    autoClose: 1500, // Đóng sau 3 giây
                    hideProgressBar: true, // Ẩn thanh tiến độ
                    closeButton: false, // Ẩn nút đóng
                    className: "custom-toast", // Thêm class để tùy chỉnh CSS
                    draggable: false, // Tắt kéo di chuyển
                    rtl: false, // Không hỗ trợ RTL
                }
            );
        }
        else if (amount === 0 && bookSale.quantity > 0) {
            toast.error(<div className="d-flex justify-content-center align-items-center gap-2">
                Vui lòng chọn số lượng

            </div>,
                {
                    position: "top-center", // Hiển thị toast ở vị trí trung tâm trên
                    autoClose: 1500, // Đóng sau 3 giây
                    hideProgressBar: true, // Ẩn thanh tiến độ
                    closeButton: false, // Ẩn nút đóng
                    className: "custom-toast", // Thêm class để tùy chỉnh CSS
                    draggable: false, // Tắt kéo di chuyển
                    rtl: false, // Không hỗ trợ RTL
                }
            );
        }
        setAmount(0);

    };





    const handleCheckout = (product) => {
        if (bookSale.quantity > 0) {
            const productsData = {};
            productsData[product._id] = bookDetail;
            const itemData = {
                bookId: productsData[product._id],
                title: product.title,
                quantity: amount,
                price: priceDiscount
            };

            if (itemData.quantity <= 0) {
                toast.error(<div className="d-flex justify-content-center align-items-center gap-2">
                    Vui lòng

                </div>,
                    {
                        position: "top-center",
                        autoClose: 1500,
                        hideProgressBar: true,
                        closeButton: false,
                        className: "custom-toast",
                        draggable: false,
                        rtl: false,
                    }
                );
            }

            // Lưu vào localStorage
            localStorage.setItem('itemsPayment', JSON.stringify([itemData])); // Giả sử chỉ có 1 sản phẩm trong lúc này
            localStorage.removeItem('discount');
            // Sau khi lưu xong, chuyển hướng đến trang thanh toán
            navigate('/checkout');
        }
        else {
            toast.error(<div className="d-flex justify-content-center align-items-center gap-2">
                Sản phẩm đã hết hàng vui lòng quay lại sau

            </div>,
                {
                    position: "top-center",
                    autoClose: 1500,
                    hideProgressBar: true,
                    closeButton: false,
                    className: "custom-toast",
                    draggable: false,
                    rtl: false,
                }
            );
        }
    }

    return (
        <div className="container mt-4">

            <div className="row">
                <div className="col-md-4">
                    <div className="pd-gallery">
                        <div className="pd-main-image bg-white p-3 rounded shadow-sm d-flex justify-content-center align-items-center">
                            {selectedImage ? (
                                <img alt={`${bookDetail.title}`} src={selectedImage} className="img-fluid d-block pd-main-img" />
                            ) : (
                                <div className="pd-placeholder">No image</div>
                            )}
                        </div>
                        <div className="pd-thumbs d-flex mt-2">
                            {
                                Array.isArray(bookDetail.images) ? (
                                    bookDetail.images.slice(0, 4).map((img, idx) => (
                                        <button key={idx} className={`pd-thumb-btn ${selectedImage === img ? 'active' : ''}`} onClick={() => setSelectedImage(img)}>
                                            <img src={img} alt={`thumb-${idx}`} />
                                        </button>
                                    ))
                                ) : (
                                    <button className="pd-thumb-btn active"><img src={bookDetail.images} alt="thumb" /></button>
                                )
                            }
                            {Array.isArray(bookDetail.images) && bookDetail.images.length > 4 && (
                                <div className="pd-more-count">+{bookDetail.images.length - 4}</div>
                            )}
                        </div>
                        <div className="mt-3">
                            <div className="d-flex align-items-center mb-2">
                                <button className="btn btn-outline-secondary" onClick={decreaseAmount}>-</button>
                                <input className="form-control text-center mx-2" id="quantity" type="text" value={amount} style={{ width: "70px" }} onChange={(e) => {
                                    const value = (Number(e.target.value))
                                    if (!isNaN(value) && value <= bookSale.quantity) {
                                        setAmount(value)
                                    }
                                }} />
                                <button className="btn btn-outline-secondary" onClick={increaseAmount}>+</button>
                            </div>
                            <div className="d-flex gap-2">
                                <button
                                    className="btn btn-outline-danger d-flex align-items-center justify-content-center px-3 py-2 text-nowrap"
                                    onClick={() => addToCart(bookDetail)}
                                >
                                    <i className="fas fa-shopping-cart me-2"></i> Thêm vào giỏ hàng
                                </button>
                                <button
                                    className="btn btn-danger d-flex align-items-center justify-content-center px-3 py-2 text-nowrap"
                                    onClick={() => handleCheckout(bookDetail)}
                                >
                                    Mua ngay
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Phần chi tiết sản phẩm với cuộn riêng */}
                <div className="col-md-8">
                    <div className="bg-white p-3 rounded shadow-sm tw-not-italic" style={{ height: "200px", overflowY: "auto" }}>
                        <div className="mb-4">
                            <h1 className="fs-4 fw-bold text-dark mb-2">{bookDetail.title}</h1>
                        </div>

                        <div className="d-flex align-items-center mb-2">
                            {(bookSale.quantity >= 10) ? <>
                                <span className="me-2 text-warning">
                                    <i className="bi bi-check-circle"></i>
                                </span>
                                <span className="badge bg-success text-white">
                                    (SL còn lại: {bookSale.quantity})
                                </span>
                            </> : (bookSale.quantity > 0 && bookSale.quantity < 10) ? (
                                <>
                                    <span className="me-2 text-warning">
                                        <i className="bi bi-check-circle"></i> Sắp hết hàng
                                    </span>
                                    <span className="badge bg-success text-white">
                                        (SL còn lại: {bookSale.quantity})
                                    </span>
                                </>
                            ) : (
                                <>
                                    <span className="me-2 text-danger">
                                        <i className="bi bi-x-circle"></i> Hết hàng
                                    </span>
                                    <span className="badge bg-danger text-white">
                                        (SL còn lại: 0)
                                    </span>
                                </>
                            )}
                        </div>

                        <div className="mb-3">
                            {bookSale.discount > 0 ? (
                                <div className="tw-flex tw-flex-col tw-items-start">
                                    <div className="tw-flex tw-items-center">
                                        <span className="fs-3 text-danger fw-bold tw-not-italic">
                                            {formatCurrency(priceDiscount)}
                                        </span>
                                        <span className="ms-2 bg-danger text-white px-2 rounded">-{bookSale.discount}%</span>
                                    </div>
                                    <span className="text-muted text-decoration-line-through tw-text-sm tw-mt-1 tw-not-italic">
                                        {formatCurrency(bookSale.price)}
                                    </span>
                                </div>
                            ) : (
                                <span className="fs-3 text-danger fw-bold tw-not-italic">
                                    {formatCurrency(bookSale.price)}
                                </span>
                            )}
                        </div>



                    </div>

                    <div className="my-5">
                        <div className="card shadow-sm p-4 pd-card-common">
                            <h1 className="card-title fs-4 fw-bold text-dark mb-4">Thông tin chi tiết</h1>
                            <div className="card-body">
                                {[
                                    { label: "Mã hàng", value: `${bookDetail._id}` },
                                    { label: "Tác giả", value: `${bookDetail.author}` },

                                    { label: "NXB", value: `${bookDetail.publisher}` },

                                    { label: "Thể loại", value: `${bookDetail.categoryId.nameCategory}` },

                                ].map((item, index) => (
                                    <div key={index} className="row border-bottom py-2">
                                        <div className="col-4 fw-semibold ">{item.label}</div>
                                        <div className="col-8 text-dark">{item.value}</div>
                                    </div>
                                ))}

                            </div>
                        </div>
                    </div>
                    <div className="card p-4 shadow-lg pd-card-common">
                        <h1 className="card-title fs-5 fw-bold mb-3 text-center">Mô tả sản phẩm</h1>

                        <div
                            style={{
                                maxHeight: expanded ? 'none' : '100px', // Điều chỉnh chiều cao tối đa
                                overflow: 'hidden',
                                transition: 'max-height 0.3s ease',
                            }}
                            dangerouslySetInnerHTML={{ __html: fullText }}  // Set HTML content here
                        />

                        {showMoreButton && (
                            <div className="text-center mt-3">
                                <button className="btn-link" onClick={toggleExpanded}>
                                    {expanded ? "Rút gọn" : "Xem thêm"}
                                </button>
                            </div>
                        )}
                    </div>

                </div>
            </div>

            <div className="container-fluid d-flex justify-content-center align-items-center mt-5">
                <div className="bg-white p-5 rounded shadow w-100" >
                    <BookReviews bookId={productId} />
                </div>
            </div>
            <ToastContainer />
        </div>
    );
}

export default ProductDetail;