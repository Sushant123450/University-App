import ContentLoader from "react-content-loader";

// CARD SHIMMER
export const renderShimmerCard = () => (
  <div className="relative w-full h-[100px] rounded-lg shadow-md bg-white overflow-hidden flex items-center justify-center">
    <ContentLoader
      viewBox="0 0 400 100"
      className="w-full h-full"
      backgroundColor="#f3f3f3"
      foregroundColor="#ecebeb"
    >
      <rect x="10" y="20" rx="5" ry="5" width="240" height="20" />
      <rect x="10" y="50" rx="5" ry="5" width="160" height="2" />
      <rect x="300" y="30" rx="5" ry="5" width="90" height="30" />
    </ContentLoader>
  </div>
);

// TABLE SHIMMER
export const renderShimmerTable = ({ rows = 20, columns = 20 }) => (
  <div className="overflow-x-auto w-full">
    <table className="table-auto w-full border-collapse border border-gray-200">
      <thead>
        <tr>
          {[...Array(columns)].map((_, i) => (
            <th key={i} className="bg-gray-200 h-[40px] border-b border-r px-2">
              <ContentLoader
                viewBox="0 0 100 16"
                className="w-full h-[16px]"
                backgroundColor="#f3f3f3"
                foregroundColor="#ecebeb"
              >
                <rect x="0" y="0" rx="4" ry="4" width="100" height="16" />
              </ContentLoader>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {[...Array(rows)].map((_, rowIndex) => (
          <tr key={rowIndex} className="h-[48px]">
            {[...Array(columns)].map((_, colIndex) => (
              <td key={colIndex} className="px-6 py-2 min-w-[160px] border-b border-r">
                <ContentLoader
                  viewBox="0 0 100 24"
                  className="w-full h-[24px]"
                  backgroundColor="#f3f3f3"
                  foregroundColor="#ecebeb"
                >
                  <rect x="0" y="0" rx="4" ry="4" width="100" height="24" />
                </ContentLoader>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);



