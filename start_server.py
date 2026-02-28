#!/usr/bin/env python3
"""
Server startup script for GravityShield API
"""

import uvicorn
import os

if __name__ == "__main__":
    print("Starting GravityShield API Server...")
    print("Server will be available at: http://localhost:8000")
    print("API Documentation: http://localhost:8000/docs")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
