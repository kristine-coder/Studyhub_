const { RESPONSE, findCommonTimes } = require('../server/src/services/meetings');

class MeetingPlanner {
  constructor(members) {
    this.members = [...members];
    this.availability = new Map();
    this.meetings = [];
  }

  setAvailability(member, freeTimes) {
    this.availability.set(member, new Set(freeTimes));
  }

  findCommonTimes() {
    return findCommonTimes(this.members, this.availability);
  }

  scheduleMeeting({ title, time, place }) {
    const responses = new Map(this.members.map((member) => [member, RESPONSE.NONE]));
    const meeting = { title, time, place, responses };
    this.meetings.push(meeting);
    return meeting;
  }

  respond(meeting, member, accepts) {
    meeting.responses.set(member, accepts ? RESPONSE.ACCEPTED : RESPONSE.DECLINED);
  }
}

module.exports = { MeetingPlanner, RESPONSE };
