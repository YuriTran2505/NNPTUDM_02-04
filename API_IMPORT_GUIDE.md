# API Import User - Hướng dẫn và Ví dụ

## 1. Import User từ File Upload (Khuyến nghị)

### Endpoint
```
POST /api/v1/users/import
Content-Type: multipart/form-data
```

### Using cURL
```bash
curl -X POST http://localhost:3000/api/v1/users/import \
  -F "file=@users.csv"
```

### Using Postman
1. Method: POST
2. URL: `http://localhost:3000/api/v1/users/import`
3. Headers: None (Postman tự thêm multipart/form-data)
4. Body: 
   - Type: form-data
   - Key: `file` (type: File)
   - Value: Chọn file `users.csv`
5. Send

### Response Success
```json
{
  "message": "Import started",
  "file": "users_1704067200000.csv"
}
```

## 2. Import User từ Đường Dẫn File

### Endpoint
```
POST /api/v1/users/import-csv
Content-Type: application/json
```

### Using cURL
```bash
curl -X POST http://localhost:3000/api/v1/users/import-csv \
  -H "Content-Type: application/json" \
  -d '{"filePath": "uploads/users.csv"}'
```

### Using Postman
1. Method: POST
2. URL: `http://localhost:3000/api/v1/users/import-csv`
3. Headers: Content-Type: application/json
4. Body (raw JSON):
```json
{
  "filePath": "uploads/users.csv"
}
```

### Response
```json
{
  "message": "Import started from file",
  "filePath": "uploads/users.csv"
}
```

## 3. Chuẩn bị File CSV

### Format
```csv
username,email
john_doe,john.doe@example.com
jane_smith,jane.smith@example.com
bob_wilson,bob.wilson@example.com
```

### Lưu ý
- Phải có header: `username,email`
- Một user trên một dòng
- Không có khoảng trắng thừa
- File phải lưu dưới dạng CSV (encoding UTF-8 hoặc ANSI)

## 4. Kiểm tra Kết quả

Sau khi gọi API:
1. **Xem Console**: Quá trình import sẽ được log chi tiết:
   ```
   📋 Bắt đầu import 3 user...
   ✅ john_doe - Tạo tài khoản thành công
   ✅ jane_smith - Tạo tài khoản thành công
   ✅ bob_wilson - Tạo tài khoản thành công
   
   🎉 Hoàn thành import!
   ✅ Thành công: 3 user
   ❌ Lỗi: 0 user
   ```

2. **Kiểm tra Email**: User sẽ nhận email chứa password

3. **Kiểm tra Database**:
   ```bash
   # Kiểm tra tất cả user
   GET /api/v1/users
   
   # Kết quả
   [
     {
       "_id": "507f1f77bcf86cd799439011",
       "username": "john_doe",
       "email": "john.doe@example.com",
       "role": "507f1f77bcf86cd799439012",
       "status": true,
       "isDeleted": false,
       ...
     },
     ...
   ]
   ```

## 5. Xử lý Lỗi

### Nếu gặp lỗi:

**"No file uploaded"**
- Kiểm tra: file được chọn chưa?
- Kiểm tra: key form-data có phải là "file" không?

**"Only CSV files are allowed"**
- File phải có đuôi `.csv`
- Content-Type phải là `text/csv`

**"Không có role USER trong database"**
- Role "USER" chưa được tạo
- Vào database thêm role USER

**"Tài khoản hoặc email đã tồn tại"**
- Username hoặc email trùng với user được tạo trước đó
- Kiểm tra file CSV có user trùng không?

## 6. Dòng Chảy Hoàn Chỉnh

```
File CSV
    ↓
Upload API /api/v1/users/import
    ↓
Kiểm tra CSV format
    ↓
Lặp từng user:
  ├─ Kiểm tra username/email tồn tại?
  ├─ Tạo password ngẫu nhiên 16 ký tự
  ├─ Hash password bằng bcrypt
  ├─ Lưu user vào database
  └─ Gửi email password
    ↓
Log kết quả
    ↓
User có tài khoản + nhận email password
```

## 7. Security

- ✅ Password được hash bằng bcrypt (10 rounds)
- ✅ Email không được expose trong response
- ✅ Validation username/email format
- ✅ Kiểm tra duplicate trước khi tạo
- ✅ Error message không lộ thông tin nhạy cảm
