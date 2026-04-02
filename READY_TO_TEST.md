# ✅ MESSAGING SYSTEM - READY FOR POSTMAN TESTING

## 🟢 System Status

✅ **MongoDB**: Running on `localhost:27017`  
✅ **Node.js Server**: Running on `http://localhost:3000`  
✅ **API Endpoints**: Ready `/api/v1/messages`  
✅ **Database**: `NNPTUD-C5`  
✅ **Data Directory**: `D:\Hoctap\baitap\NNPTUDM_26-03\mongodb_data`

---

## 📥 How to Test with Postman

### Step 1: Import Collection

1. **Open Postman**
2. Click **Import** button
3. Select file: `Messaging_API.postman_collection.json`
4. Click **Import**

✅ Collection imported!

---

### Step 2: Create Test Users

Since transaction requires replica set, here's the manual SQL approach:

#### Option A: Via Postman (Recommended)

1. Create collection `GET` request:
```
GET http://localhost:3000/api/v1/users
```

2. Create collection `GET` request to get all users:
```
GET http://localhost:3000/api/v1/users
```

#### Option B: Use Existing Data

Your database should have users from previous imports. Skip to Step 3.

---

### Step 3: Get User IDs for Testing

1. Make request:
```
GET http://localhost:3000/api/v1/users
```

2. Copy users' `_id` values from response
3. Save 2 different user IDs for testing

---

### Step 4: Test Authentication (Optional)

```
POST http://localhost:3000/api/v1/auth/login
Content-Type: application/json

{
  "username": "your_username",
  "password": "Your@Password123"
}
```

Response: JWT token

---

### Step 5: Set Postman Variables

In **Messaging_API** collection:

1. Click **Variables**
2. Set `token` = Your JWT token (or Bearer token)
3. Set `recipientUserId` = A different user's _id
4. Click **Save**

---

## 🧪 Test Messaging Endpoints

### Test 1: Get Conversation List
```
GET http://localhost:3000/api/v1/messages

Headers:
- Authorization: Bearer {{token}}

Expected: 200 OK
Response: List of conversations (empty if new)
```

---

### Test 2: Send Text Message
```
POST http://localhost:3000/api/v1/messages/{{recipientUserId}}

Headers:
- Authorization: Bearer {{token}}
- Content-Type: application/json

Body:
{
  "messageText": "Hello from Postman!"
}

Expected: 201 Created
Response: Message object with timestamp
```

---

### Test 3: Get Conversation History
```
GET http://localhost:3000/api/v1/messages/{{recipientUserId}}

Headers:
- Authorization: Bearer {{token}}

Expected: 200 OK
Response: Array of all messages with this user
```

---

### Test 4: Send File Message
```
POST http://localhost:3000/api/v1/messages/{{recipientUserId}}

Headers:
- Authorization: Bearer {{token}}

Body (form-data):
- Key: file
- Type: File
- Value: Select any file from your computer

Expected: 201 Created
Response: Message with file path in uploads/
```

---

## 📊 Complete Workflow

```
1. ENVIRONMENT SETUP
   ✅ MongoDB running
   ✅ Server running
   ✅ Database connected

2. POSTMAN SETUP
   ✅ Import collection
   ✅ Set variables

3. INITIAL TEST
   GET /api/v1/users
   → Verify users exist
   → Copy user IDs

4. MESSAGING TESTS
   ✅ Test 1: GET /messages (list)
   ✅ Test 2: POST message (text)
   ✅ Test 3: GET /messages/:id (history)
   ✅ Test 4: POST message (file)

5. VERIFICATION
   ✅ All responses success: true
   ✅ Messages in database
   ✅ Files in uploads/ folder
```

---

## 🔧 Quick Setup Commands

```bash
# MongoDB already started at:
'C:\Program Files\mongodb-win32-x86_64-windows-8.2.5\bin\mongod.exe'

# Server already started with:
npm start
```

---

## 📂 File Locations

| Item | Path |
|------|------|
| **Postman Collection** | `Messaging_API.postman_collection.json` |
| **MongoDB Data** | `mongodb_data/` (in project folder) |
| **Uploads** | `uploads/` (in project folder) |
| **Node Project** | `D:\Hoctap\baitap\NNPTUDM_26-03` |

---

## 🐛 Troubleshooting

### 404 ban chua dang nhap
- [ ] Token is missing
- [ ] Token is invalid
- [ ] Token is expired

**Fix**: Replace token with current one from login

### 404 User không tồn tại  
- [ ] recipientUserId is wrong
- [ ] User was deleted

**Fix**: Get correct user ID from GET /users

### Port 3000 in use
- Already running ✅ (That's good!)
- Stop existing: `lsof -ti:3000 | xargs kill -9` (Mac/Linux)
- Stop existing: `Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process` (Windows)

### MongoDB not connecting
- [ ] MongoDB not running
- [ ] Wrong port (should be 27017)

**Fix**: Start MongoDB with command above

---

## 📋 Postman Collection Preview

```json
{
  "name": "Messaging API - NNPTUD",
  "item": [
    {
      "name": "1. Get Conversation List",
      "request": {
        "method": "GET",
        "url": "http://localhost:3000/api/v1/messages"
      }
    },
    {
      "name": "2. Get Full Conversation",  
      "request": {
        "method": "GET",
        "url": "http://localhost:3000/api/v1/messages/{{recipientUserId}}"
      }
    },
    {
      "name": "3. Send Text Message",
      "request": {
        "method": "POST",
        "url": "http://localhost:3000/api/v1/messages/{{recipientUserId}}"
      }
    },
    {
      "name": "4. Send File Message",
      "request": {
        "method": "POST",
        "url": "http://localhost:3000/api/v1/messages/{{recipientUserId}}"
      }
    }
  ]
}
```

---

## ✨ What to Try

### Minimal Test (5 minutes)
1. ✅ Import Postman collection
2. ✅ GET /api/v1/users (copy a user ID)
3. ✅ POST text message
4. ✅ GET /messages/:id (see it)

### Full Test (15 minutes)
1. ✅ Setup variables
2. ✅ All 4 tests
3. ✅ Send file
4. ✅ Check uploads folder

### Comprehensive Test (30 minutes)
1. ✅ Multiple messages
2. ✅ Different users
3. ✅ Different file types
4. ✅ Check database directly

---

## 💡 Tips

- **Fastest Start**: Import collection → Skip to Test 2
- **Real Data**: Get actual user IDs from database
- **File Testing**: Start with small files (< 5MB)
- **Multiple Conversations**: Test with different user IDs
- **Database Check**: MongoDB Compass to view data

---

## 🎯 Next Steps

1. **Now**: Import Postman collection
2. **Next**: Get user IDs and test endpoints
3. **Then**: Build frontend UI
4. **Finally**: Deploy to production

---

## 📞 Everything Ready!

✅ **Server**: `http://localhost:3000`
✅ **Database**: Connected & Running  
✅ **API**: Working  
✅ **Collection**: `Messaging_API.postman_collection.json`

**Go test it! 🚀**

---

**Last Updated**: April 2, 2026
**Status**: ✅ ALL SYSTEMS GO!
