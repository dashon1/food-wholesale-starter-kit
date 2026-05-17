from dotenv import load_dotenv
import os

load_dotenv()

from prisma import Prisma

prisma = Prisma()

async def seed():
    await prisma.connect()

    # Clear existing products
    await prisma.product.delete_many()

    # Create three product tiers
    products = [
        {
            "name": "Food Business Wholesale Starter Kit",
            "slug": "wholesale-starter",
            "description": "Get started with wholesale selling. Includes the core checklist and essential templates to begin approaching retailers.",
            "price": 6700,  # $67
            "tier": "starter",
            "featured": False,
            "features": "Wholesale Readiness Checklist|Product Spec Sheet Template|Case Pricing Worksheet|Minimum Order Policy|Delivery Terms Template|Basic Email Templates",
            "pdfPath": "/products/Food_Business_Wholesale_Starter_Kit.pdf"
        },
        {
            "name": "Food Business Wholesale Professional Kit",
            "slug": "wholesale-professional",
            "description": "The complete package for serious wholesale growth. All templates, checklists, and scripts to land and keep retail accounts.",
            "price": 9900,  # $99
            "tier": "professional",
            "featured": True,
            "features": "Everything in Starter|Retail Buyer Pitch Email|Sample Drop-Off Script|Store Follow-Up Sequence|Wholesale Profit Calculator|Retail Display Checklist|All Templates Fully Editable|Priority Email Support",
            "pdfPath": "/products/Food_Business_Wholesale_Starter_Kit.pdf"
        },
        {
            "name": "Food Business Wholesale Agency Kit",
            "slug": "wholesale-agency",
            "description": "Ultimate wholesale toolkit with white-label rights. Use for client work or build a consulting business around the templates.",
            "price": 19900,  # $199
            "tier": "agency",
            "featured": False,
            "features": "Everything in Professional|White-Label Rights|Client Pitch Deck|Customizable Brand Kit|Business Planning Workbook|30-Minute Strategy Call|1-Year Updates|Lifetime Access",
            "pdfPath": "/products/Food_Business_Wholesale_Starter_Kit.pdf"
        }
    ]

    for product in products:
        await prisma.product.upsert(
            where={"slug": product["slug"]},
            update=product,
            create=product
        )

    # Create admin user (password: admin123)
    from bcryptjs import hashpw
    password = hashpw("admin123".encode(), bcryptjs.gensalt()).decode()

    await prisma.admin.upsert(
        where={"email": "admin@example.com"},
        update={"password": password},
        create={
            "email": "admin@example.com",
            "password": password
        }
    )

    print("Seeded 3 products and admin user")
    await prisma.disconnect()

if __name__ == "__main__":
    import asyncio
    import bcryptjs
    asyncio.run(seed())