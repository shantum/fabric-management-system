# Fabric Management System

A comprehensive management system for fabric inventory and product data.

## Features

- **Inventory Management**: Track fabric stock, consumption, and adjustments.
- **Product Management**: Manage product details including SKU, name, color, and size.
- **Data Import**: Smart CSV import functionality with upsert logic for products.
- **Analytics**: Visual insights into inventory and product data.
- **Modern UI**: Built with a responsive and accessible user interface.

## Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/) primitives, [Lucide React](https://lucide.dev/) icons
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Charts**: [Recharts](https://recharts.org/)
- **Data Parsing**: [PapaParse](https://www.papaparse.com/)
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js (v18 or later recommended)
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/shantum/fabric-management-system.git
   cd fabric-management-system
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

- `/app`: Next.js App Router pages and layouts
- `/components`: Reusable UI components
- `/lib`: Utility functions, types, and store configurations
- `/public`: Static assets

## License

[MIT](LICENSE)
