import { CoPresentOutlined } from "@mui/icons-material";

 export const parseLeadTime = (leadTime) => {
      const match = leadTime.match(/^PT(\d+)(H|M)$/);
      if (!match) return 0;
    
      const value = parseInt(match[1], 10);
      const unit = match[2];
    
      if (unit === 'H') {
        return value * 60; 
      } else if (unit === 'M') {
        return value; 
      }
      return 0;
    };


    export const parseMaxAdvance = (maxAdvance)=> {
      if(maxAdvance){
        const match = maxAdvance.match(/^P(\d+)D$/);
        if (!match) return 0;
        return parseInt(match[1], 10);
      }
    };

    export const parseMinLeadTime = (leadTime) => {
      if (!leadTime || typeof leadTime !== 'string') return 0;
    
      const match = leadTime.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
      if (!match) return 0;
    
      const days = parseInt(match[1] || '0', 10);
      const hours = parseInt(match[2] || '0', 10);
      const minutes = parseInt(match[3] || '0', 10);
      const seconds = parseInt(match[4] || '0', 10);
    
      const totalMinutes = (days * 24 * 60) + (hours * 60) + minutes + (seconds > 0 ? 1 : 0);
      
      const totalDays = totalMinutes >= 24 * 60 ? Math.ceil(totalMinutes / (24 * 60)) : 0;
    
      return totalDays;
    };
    

   export const parseISODuration = (duration) => {
      const match = duration.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
    
      if (!match) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }
    
      const days = parseInt(match[1] || '0', 10);
      const hours = parseInt(match[2] || '0', 10);
      const minutes = parseInt(match[3] || '0', 10);
      const seconds = parseInt(match[4] || '0', 10);
    
      return { days, hours, minutes, seconds };
    };