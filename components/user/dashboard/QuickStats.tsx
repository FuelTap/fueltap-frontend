interface QuickStatsProps {
  totalOrders?: number;
  thisMonthOrders?: number;
  avgDelivery?: string;
}

const QuickStats = ({
  totalOrders = 0,
  thisMonthOrders = 0,
  avgDelivery = "—",
}: QuickStatsProps) => {
  return (
    <div className="">
      <h3 className="font-pjs text-black text-base lg:text-xl font-semibold">
        Quick stats
      </h3>
      <div className="flex items-center justify-between gap-2">
        <div className="w-45 bg-white py-4 border-[0.5px] rounded-md border-gray-100 ps-3 pe-6">
          <h5 className="text-grey-800 font-medium text-xs md:text-base mb-6">
            Total Orders
          </h5>
          <p className="text-black text-base md:text-lg font-semibold">
            {totalOrders}
          </p>
        </div>
        {/* 2 */}
        <div className="w-45 bg-white py-4 border-[0.5px] rounded-md border-gray-100 ps-3 pe-6">
          <h5 className="text-grey-800 font-medium text-xs md:text-base mb-6">
            This Month
          </h5>
          <p className="text-black text-base md:text-lg font-semibold">
            {thisMonthOrders}
          </p>
        </div>
        {/* 3 */}
        <div className="w-45 bg-white py-4 border-[0.5px] rounded-md border-gray-100 ps-3 pe-6">
          <h5 className="text-grey-800 font-medium text-xs md:text-base mb-6">
            Avg Delivery
          </h5>
          <p className="text-black text-base md:text-lg font-semibold">
            {avgDelivery}
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuickStats;
